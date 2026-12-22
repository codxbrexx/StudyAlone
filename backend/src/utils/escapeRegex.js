/** Makes user input safe to embed in a RegExp or $regex as literal text. */
const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

module.exports = escapeRegex;
