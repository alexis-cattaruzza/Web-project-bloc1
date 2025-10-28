const db = require('../models/db_conf.js');

//Get all tickets from a user id
module.exports.getUserTicketList = (userid) => {
    const stmt_all = db.prepare("SELECT * FROM tickets WHERE user = ? ORDER BY creation_date_time DESC");
    return stmt_all.all(userid);
};

//Get all open tickets (for admin)
module.exports.ticketList = () => {
    const stmt_all = db.prepare("SELECT * FROM tickets WHERE is_active = 1");
    return stmt_all.all();
};

//Get number of active ticket with user id
module.exports.nbUserActiveTickets = (userid) => {
    const stmt = db.prepare("SELECT COUNT(*) FROM tickets WHERE user = ? AND is_active = 1");
    const result = stmt.get(userid);
    return result["COUNT(*)"];
};

//Get number of active (Admin)
module.exports.nbActiveTickets = () => {
    const stmt = db.prepare("SELECT COUNT(*) FROM tickets WHERE is_active = 1");
    const result = stmt.get();
    return result["COUNT(*)"];
};

/* GET number of closed ticket with user id */
module.exports.nbUserClosedTickets = (userid) => {
    const stmt = db.prepare("SELECT COUNT(*) FROM tickets WHERE user = ? AND is_active = 0");
    const result = stmt.get(userid);
    return result["COUNT(*)"];
};

/* INSERT new ticket */
module.exports.newticket = (data) => {
    const stmt = db.prepare('INSERT INTO tickets (user, subject, picture) VALUES (?, ?, ?)');
    const info = stmt.run(data.user, data.subject, data.picture);
    console.log("New ticket add in database" + info.changes);
};

/* GET last ticket id */
module.exports.lastTicketId = () => {
    const stmt_one = db.prepare("SELECT MAX(id_ticket) FROM tickets");
    const result = stmt_one.get();
    return result["MAX(id_ticket)"];
};

/* GET ticket informations */
module.exports.find = (id) => {
    const stmt_one = db.prepare("SELECT * FROM tickets WHERE id_ticket = ?");
    return stmt_one.get(id);
};

/* GET ticket messages */
module.exports.messages = (id) => {
    const stmt_all = db.prepare("SELECT * FROM messages WHERE ticket = ?");
    return stmt_all.all(id);
};

/* INSERT new message */
module.exports.sendmessage = (data) => {
    const stmt = db.prepare('INSERT INTO messages (ticket, user, message) VALUES (?, ?, ?)');
    const info = stmt.run(data.ticket, data.user, data.message);
};

/* CLOSE ticket */
module.exports.closeticket = (id) => {
    const stmt_update = db.prepare('UPDATE tickets SET is_active = 0 WHERE id_ticket = ?');
    return stmt_update.run(id);
};