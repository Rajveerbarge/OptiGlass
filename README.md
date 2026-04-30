# Window & Door Production & Optimization App

A full-stack web application designed for window and door manufacturing. It provides a highly efficient First Fit Decreasing (FFD) algorithm to minimize raw material waste when cutting standard 6000mm aluminum/uPVC bars based on structural typologies.

## Tech Stack
- **Backend:** Node.js, Express.js
- **Frontend:** EJS (Templating), Vanilla CSS (Glassmorphism inspired, Mobile Responsive), Vanilla JavaScript
- **Reporting:** PDFKit (Quotations), ExcelJS (Bill of Quantities)
- **Data Layer:** JSON-based persistent models

## Features
- **Dynamic Typology Processing:** Rules engine evaluates cut formulas based on Window Width/Height.
- **Bar Optimizer Engine:** First Fit Decreasing algorithm computes cutting paths, reducing waste and boosting efficiency.
- **Reporting:** Auto-generate PDF Quotations and Excel Bill of Quantities.
- **Responsive UI:** Modern, vibrant, and interactive dashboard that wows the user.

## Local Setup Instructions

1. **Prerequisites:**
   Ensure you have Node.js (v14 or higher) installed on your machine.

2. **Navigate to the project directory:**
   ```bash
   cd e:/SY/CCD
   ```

3. **Install Dependencies:**
   Run the following command to install required modules (`express`, `ejs`, `pdfkit`, `exceljs`):
   ```bash
   npm install
   ```

4. **Run the Application:**
   To start the server, run:
   ```bash
   npm start
   ```
   *Note: For development, you can use `npm run dev`.*

5. **Access the App:**
   Open your browser and navigate to [http://localhost:3000](http://localhost:3000)

## Production Deployment (Digital Ocean)

1. **Provision a Droplet:**
   Create an Ubuntu Droplet on DigitalOcean.

2. **Access via SSH:**
   ```bash
   ssh root@your_server_ip
   ```

3. **Environment Setup:**
   Install Node.js and NPM:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

4. **Transfer the Application:**
   Clone your project repository or copy the files into a directory like `/var/www/window-optimizer`.

5. **Install PM2 (Process Manager):**
   ```bash
   sudo npm install pm2@latest -g
   ```

6. **Start Application via PM2:**
   ```bash
   cd /var/www/window-optimizer
   npm install --production
   pm2 start app.js --name "window-optimizer"
   pm2 startup
   pm2 save
   ```

7. **Configure NGINX (Reverse Proxy):**
   ```bash
   sudo apt install nginx
   ```
   Configure `/etc/nginx/sites-available/default` to forward requests to `localhost:3000`:
   ```nginx
   server {
       listen 80;
       server_name your_domain_or_IP;

       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```
   Restart Nginx:
   ```bash
   sudo systemctl restart nginx
   ```

8. **Secure with SSL:**
   Use Certbot to generate Let's Encrypt SSL certificates for HTTPS access.

## Architecture Highlights
- **MVC Pattern:** Strictly separates views (EJS), models (JSON DB), and controllers logic inside `app.js`.
- **Services Layer:** Contains robust business logic like the `optimizer.js` independent of the HTTP context.
- **Code Quality:** Fully commented, ES6+ compliant, avoiding global variable pollution.
