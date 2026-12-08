const EventEmitter = require('events');

/**
 * Custom EventEmitter for SwiftParcel domain events.
 */
class ParcelEventEmitter extends EventEmitter {}

module.exports = new ParcelEventEmitter();
