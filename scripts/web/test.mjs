import { recipe, play } from "./motion.js";
const r = [0, 0.1, 0.27, 0.4, 0.55].map(t => recipe("chip.in.scale", t).toFixed(2));
console.log("chip.in.scale", r.join(" "));
console.log("enter at 10% of 0.5s:", (play([[0, 0, "enter"], [0.5, 100]], 0.05)).toFixed(1), "% of the path");
