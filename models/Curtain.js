const db = require('./db_conf');

// Get list of all fabrics
module.exports.allFabrics = () => {
    const stmt_all = db.prepare('SELECT * FROM fabrics');
    return stmt_all.all();
};

// Find a fabric
module.exports.find = (id_fabric) => {
    console.log(id_fabric);
    const stmt = db.prepare('SELECT * FROM fabrics WHERE id_fabric = ?');
    return stmt.get(id_fabric);
}

// Add a new order
module.exports.addOrder = (data) => {
    console.log(data);
    const stmt = db.prepare('INSERT INTO orders(user, fabric, curtain_height, curtain_width, quotation) VALUES (?, ?, ?, ?, ?)');
    const info = stmt.run(data.user, data.fabric, data.curtain_height, data.curtain_width, data.quotation);
    console.log("Order information :" + info.changes);
};

// Get list of all orders for a user 
module.exports.allOrdersForUser = (userid) => {
    console.log(userid);
    const stmt_all = db.prepare('SELECT * FROM orders WHERE user = ? ORDER BY orders_number DESC');
    return stmt_all.all(userid);
};

// Get list of all orders for admin (all users)
module.exports.allOrders = () => {
    const stmt_all = db.prepare('SELECT orders.*, users.lastname AS user_lastname, users.firstname AS user_firstname  FROM orders JOIN users ON orders.user = users.id_user ORDER BY orders_number DESC');
    return stmt_all.all();
};

// Update status of an order
module.exports.updateStatus = (data) => {
    console.log(data);
    const stmt_update = db.prepare('UPDATE orders SET status = ? WHERE orders_number = ?');
    return stmt_update.run(data.status, data.order_number);
};
