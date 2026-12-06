const mongoose = require('mongoose');

function isPlainObject(value) {
    return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function isNumberInRange(value, min, max) {
    return typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max;
}

function isValidObjectId(id) {
    return mongoose.isValidObjectId(id);
}

module.exports = {
    isPlainObject,
    isNumberInRange,
    isValidObjectId
};
