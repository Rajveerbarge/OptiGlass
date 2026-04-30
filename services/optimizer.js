/**
 * Optimizer Service for Bar Cutting using First Fit Decreasing (FFD) algorithm.
 * Evaluates requested cut lengths against standard bar lengths to minimize waste.
 */

/**
 * Optimizes linear cutting of materials based on First Fit Decreasing algorithm.
 * 
 * @param {Array<number>} requiredLengths - Array of lengths needed to be cut (in mm).
 * @param {number} standardBarLength - The standard length of the raw material bar (default 6000mm).
 * @returns {Object} An object containing the optimization results.
 */
function optimizeCuts(requiredLengths, standardBarLength = 6000) {
    if (!requiredLengths || requiredLengths.length === 0) {
        return {
            totalBarsNeeded: 0,
            bars: [],
            totalWaste: 0,
            efficiency: 100
        };
    }

    // Sort required lengths in descending order (First Fit Decreasing)
    const sortedLengths = [...requiredLengths].sort((a, b) => b - a);

    const bars = []; // Array of bars, each bar is { length: number, remaining: number, cuts: Array<number> }

    for (const length of sortedLengths) {
        if (length > standardBarLength) {
            throw new Error(`Required length ${length}mm exceeds standard bar length of ${standardBarLength}mm.`);
        }

        let fitFound = false;

        // Try to fit in existing bars (First Fit)
        for (const bar of bars) {
            if (bar.remaining >= length) {
                bar.cuts.push(length);
                bar.remaining -= length;
                fitFound = true;
                break;
            }
        }

        // If it doesn't fit in any existing bar, open a new bar
        if (!fitFound) {
            bars.push({
                length: standardBarLength,
                remaining: standardBarLength - length,
                cuts: [length]
            });
        }
    }

    // Calculate waste and efficiency
    const totalBarsNeeded = bars.length;
    const totalMaterialUsed = totalBarsNeeded * standardBarLength;
    const totalMaterialRequired = sortedLengths.reduce((sum, len) => sum + len, 0);
    const totalWaste = totalMaterialUsed - totalMaterialRequired;
    let efficiency = 100;
    if (totalMaterialUsed > 0) {
        efficiency = ((totalMaterialRequired / totalMaterialUsed) * 100).toFixed(2);
    }

    return {
        totalBarsNeeded,
        bars,
        totalWaste,
        efficiency: parseFloat(efficiency)
    };
}

module.exports = {
    optimizeCuts
};
