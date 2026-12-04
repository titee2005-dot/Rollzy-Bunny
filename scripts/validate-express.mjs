import { validateStops, STOPS } from "../src/RoseExpress/data/stations.js";
const { valid, errors } = validateStops();
if (!valid) { console.error(errors.join("\n")); process.exitCode = 1; }
else console.log(`Rose Express route valid: ${STOPS.length} stops.`);
