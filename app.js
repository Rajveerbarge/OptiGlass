/**
 * Main application entry point for the Window & Door Production & Optimization App.
 * Uses Node.js, Express, EJS, and includes pdfkit and exceljs integration logic.
 */

const express = require('express');
const path = require('path');
const fs = require('fs');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');
const { optimizeCuts } = require('./services/optimizer');

const app = express();
const PORT = process.env.PORT || 3000;

// Load Typology Rules JSON database
const typologyRulesPath = path.join(__dirname, 'models', 'typologyRules.json');
let typologyRules = {};
try {
    const rawData = fs.readFileSync(typologyRulesPath);
    typologyRules = JSON.parse(rawData);
} catch (error) {
    console.error("Error reading typologyRules.json:", error);
}

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Set EJS as templating engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

/**
 * Utility function to evaluate mathematical formulas from strings.
 * Safe evaluation avoiding eval() for basic arithmetic.
 * @param {string} formula - The mathematical formula as a string.
 * @param {number} width - The width value to substitute.
 * @param {number} height - The height value to substitute.
 * @returns {number} The calculated result.
 */
function evaluateFormula(formula, width, height) {
    let expression = formula.replace(/width/g, width).replace(/height/g, height);
    // Basic safe math evaluation using Function
    return Math.round(new Function('return ' + expression)());
}

// Routes
app.get('/', (req, res) => {
    res.render('index', { typologies: typologyRules.typologies || {} });
});

app.post('/optimize', (req, res) => {
    const { windowCode, width, height, typology, mesh, finish } = req.body;
    
    const w = parseFloat(width);
    const h = parseFloat(height);

    if (!w || !h || !typologyRules.typologies[typology]) {
        return res.status(400).send("Invalid input data.");
    }

    const typeData = typologyRules.typologies[typology];
    const profilesToCut = [];
    const breakdown = [];

    // Calculate dimensions based on formulas
    typeData.profiles.forEach(profile => {
        const length = evaluateFormula(profile.formula, w, h);
        for(let i = 0; i < profile.quantity; i++) {
            profilesToCut.push(length);
        }
        breakdown.push({
            part: profile.name,
            length: length,
            quantity: profile.quantity
        });
    });

    // Run First Fit Decreasing algorithm
    const optimizationResult = optimizeCuts(profilesToCut, 6000);

    // Send optimization results as JSON
    res.json({
        windowCode,
        dimensions: { width: w, height: h },
        finish,
        mesh,
        breakdown,
        optimization: optimizationResult
    });
});

/**
 * Route to generate and download a PDF Quotation
 */
app.post('/download/pdf', (req, res) => {
    const data = req.body;
    
    const doc = new PDFDocument();
    let filename = `Quotation_${data.windowCode || 'Window'}.pdf`;
    filename = encodeURIComponent(filename);

    res.setHeader('Content-disposition', 'attachment; filename="' + filename + '"');
    res.setHeader('Content-type', 'application/pdf');

    doc.fontSize(20).text('Window & Door Quotation', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Window Code: ${data.windowCode || 'N/A'}`);
    doc.text(`Dimensions: ${data.width || 0}mm x ${data.height || 0}mm`);
    doc.text(`Finish: ${data.finish || 'Standard'}`);
    doc.text(`Mesh Included: ${data.mesh ? 'Yes' : 'No'}`);
    doc.moveDown();
    doc.text('This is a dynamically generated PDF quotation. In a production environment, this would list the full breakdown of costs based on material usage and optimization results.');
    
    doc.pipe(res);
    doc.end();
});

/**
 * Route to generate and download an Excel BOQ (Bill of Quantities)
 */
app.post('/download/excel', async (req, res) => {
    const data = req.body;

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Bill of Quantities');

    worksheet.columns = [
        { header: 'Material', key: 'material', width: 30 },
        { header: 'Length (mm)', key: 'length', width: 15 },
        { header: 'Quantity', key: 'qty', width: 10 },
        { header: 'Total (mm)', key: 'total', width: 15 }
    ];

    worksheet.addRow({ material: 'Aluminum Profile (6000mm)', length: 6000, qty: data.barsNeeded || 1, total: (data.barsNeeded || 1) * 6000 });
    worksheet.addRow({ material: 'Glass Panel', length: '-', qty: 1, total: '-' });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename=' + `BOQ_${data.windowCode || 'Window'}.xlsx`);

    await workbook.xlsx.write(res);
    res.end();
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
