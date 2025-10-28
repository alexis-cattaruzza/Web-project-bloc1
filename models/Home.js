const db = require('../models/db_conf.js');

/* SELECT * FROM DECORATION ITEMS */
module.exports.getNumberDecorations = () => {
    const stmt_get = db.prepare("SELECT COUNT(*) FROM decoration_items");
    const result = stmt_get.get();
    return result["COUNT(*)"];
};

/* SELECT * FROM ORDERS */
module.exports.getNumberCurtainsOrders = () => {
    const stmt_get = db.prepare("SELECT COUNT(*) FROM orders");
    const result = stmt_get.get();
    return result["COUNT(*)"];
};

/* SELECT * FROM TICKETS WHERE is_active = 0 */
module.exports.getNumberTicketsClosed = () => {
    const stmt_get = db.prepare("SELECT COUNT(*) FROM tickets WHERE is_active = 0");
    const result = stmt_get.get();
    return result["COUNT(*)"];
};
