const db = require('../models/db_conf');

module.exports.list = () => {
    return db.prepare("SELECT *FROM decoration_items ORDER BY price Desc").all();
};

module.exports.saveNewItem = (data) => {
    console.log(data);
    const stmt = db.prepare('INSERT INTO decoration_items (name, price, description, picture) VALUES (?, ?, ?, ?)');
    const info = stmt.run(data.name, data.price, data.description, data.picture);
};
module.exports.findPrice = (price) => {
    return db.prepare("SELECT * From decoration_items WHERE price = ?").get(price);
};

module.exports.findDate = (date_added) => {
    return db.prepare("SELECT * FROM decoration_items WHERE date_added = ?").get(date_added);
};

module.exports.findById = (id) => {
    return db.prepare("SELECT *FROM decoration_items WHERE id_decoration_item = ?").get(id);
};

module.exports.findIdUser = (id_user) => {
    return db.prepare("SELECT * FROM users WHERE id_user = ?").get(id_user);
};

module.exports.findIdItemDeco = (nameItem, priceItem, descriptionItem) => {
    return db.prepare("SELECT id_decoration_item FROM decoration_items WHERE name = ? AND price = ? AND description = ?").get(nameItem, priceItem, descriptionItem).id_decoration_item;
};


module.exports.filterByPriceDesc = (price) => {
    return db.prepare("SELECT * FROM decoration_items ORDER BY price DESC").all();
};

module.exports.filterByPriceAsc = (price) => {
    return db.prepare("SELECT * FROM decoration_items ORDER BY price ASC").all();

};

module.exports.filterByDateDesc = (date_added) =>{
    return db.prepare("SELECT * FROM decoration_items ORDER BY date_added DESC").all();
};

module.exports.filterByDateAsc = (date_added) => {
    return db.prepare("SELECT * FROM decoration_items ORDER BY date_added ASC").all();
};

module.exports.saveFavorite = (idUser, idItemDeco) => { 
    console.log(idUser, idItemDeco);
    const stmt = db.prepare("INSERT INTO favorites (id_user, id_decoration_item) VALUES (?,?) ");
    const info = stmt.run(idUser, idItemDeco);
};

module.exports.sortByFavorite = (idUser) => {
    return db.prepare("SELECT d.name, d.price, d.date_added FROM favorites f, decoration_items d WHERE f.id_user = ? AND f.id_decoration_item = d.id_decoration_item").all(idUser);
};

module.exports.deleteFavorite = (idUser, idItemDeco) => {
    console.log(idItemDeco);
    return db.prepare("DELETE FROM favorites WHERE id_user = ? AND id_decoration_item = ?").run(idUser,idItemDeco);
};

module.exports.findFavorite = (idUser, idItemDeco) => {
    return db.prepare("SELECT * FROM favorites WHERE id_user = ? AND id_decoration_item = ?").get(idUser, idItemDeco);
};
