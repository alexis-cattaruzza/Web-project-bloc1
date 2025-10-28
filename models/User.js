const db = require('../models/db_conf.js');

/* SELECT * FROM USERS */
module.exports.find = (email) => {
    console.log(email);
    const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
    return stmt.get(email);
}

/* INSERT INTO USERS */
module.exports.save = (data) => {
    console.log(data);
    const stmt = db.prepare('INSERT INTO users(lastname, firstname, email, password) VALUES (?, ?, ?, ?)');
    const info = stmt.run(data.lastname, data.firstname, data.email, data.password);
    console.log("user model save member" + info.changes);
};

/* SELECT * FROM USERS WITH ID*/
module.exports.getUserWithId = (id) => {
    const stmt = db.prepare('SELECT * FROM users WHERE id_user = ?');
    return stmt.get(id);
}









