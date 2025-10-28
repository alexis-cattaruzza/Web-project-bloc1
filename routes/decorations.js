const express = require('express');
const router = express.Router();

const Decoration = require("../models/Decoration.js");
const User = require('../models/User.js');

const multer = require('multer')

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
      cb(null, 'public/images')
  },
  filename: function (req, file, cb) {
      const date = new Date();
      const uniquePrefix = date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate() + '-' + date.getHours() + '-' + date.getMinutes() + '-' + date.getSeconds();
      // Math.round(Math.random() * 1E9)
      cb(null, uniquePrefix + '-' + file.originalname)
  }
});


const upload = multer({ storage: storage });
/* GET Decoration page page. */
router.get('/', (req, res, next) => {
  console.log("Decoration page");
  const decorationsTable = Decoration.list();
  res.render('decorations/decorationItem', {decorationsTable});
});

/* Method to filter the decorationTable with different option */
router.get('/filter', (req,res, next) =>{
  const filterItem = req.query.filterItem  ;
  let decorationItemFilterTable = [];
  let defaultSortBy = 'price-desc';
  

  if(filterItem === "price-asc"){
    decorationItemFilterTable = Decoration.filterByPriceAsc(Decoration.findPrice);
    defaultSortBy = 'price-asc';
    console.log(defaultSortBy);
    
  }
  else if(filterItem ===  "price-desc"){
    decorationItemFilterTable = Decoration.filterByPriceDesc(Decoration.findPrice);
    defaultSortBy = 'price-desc';
    console.log(defaultSortBy);
  }
  else if(filterItem === "date-asc"){
    decorationItemFilterTable = Decoration.filterByDateAsc(Decoration.findDate);
    defaultSortBy = 'date-asc';
    console.log(defaultSortBy);
    
  }
  else if(filterItem === "date-desc"){
    decorationItemFilterTable = Decoration.filterByDateDesc(Decoration.findDate);
    defaultSortBy = 'date-desc';
    console.log(defaultSortBy);
    
  }

  res.render('decorations/decorationItem', {decorationsTable : decorationItemFilterTable, defaultSortBy});

});

/* GET Decoration item page with only the favorite item in decorationTable */
router.get('/favoriteList', (req, res, next) =>{
  
   console.log("Favorite list OK");
  const checkedfavorite = req.query.favorite;
  const email = req.session.login;
  const user = User.find(email);
  const userid = user.id_user;
  console.log(checkedfavorite);
  let favoriteDecorationTable = [];

  if(checkedfavorite){
    favoriteDecorationTable = Decoration.sortByFavorite(userid);
    console.log(favoriteDecorationTable);
  }

  res.render('decorations/decorationItem', {decorationsTable : favoriteDecorationTable});

});

let isFavorite = false;
/* GET Decoration details page page. */
router.get('/details', (req, res, next) => {
  console.log("Decoration details page");
  const decorationId = parseInt(req.query.id);
  const email = req.session.login;
  const user = User.find(email);
  const userid = user.id_user;
  console.log(req.query.id);
  const decorationItemFound = Decoration.findById(decorationId);

  const favoriteItem = Decoration.findFavorite(userid, decorationId);
  console.log(favoriteItem);
  
  if(favoriteItem != null){
    isFavorite = true;
  }
  else{
    isFavorite = false;
  }

  console.log(isFavorite)

  console.log(decorationId);
  res.render('decorations/decorationsDetails', {decoration : decorationItemFound , isFavorite});
});



/* GET Decoration creation page page. */
router.get('/creation', (req, res, next) => {
  console.log("Decoration creation page");
  res.render('decorations/decorationsCreation');
});




/* ADD a decoration item with a name, price, description and picture */
router.post('/addDecoration', upload.single('pictureItem'), (req, res ,next)=>{
  console.log("Post ADD New item Decoration")

  let filename = null;
  if(req.file === undefined) filename = null;
  else filename = '/images/' + req.file.filename;

  Decoration.saveNewItem({
    name: req.body.nameItem,
    price: req.body.priceItem,
    description: req.body.descriptionItem,
    picture: filename,

  });  
  const name = req.body.nameItem;
  const price = req.body.priceItem;
  const description= req.body.descriptionItem;


  const detailsUrl = '/decorations/details?id=' + Decoration.findIdItemDeco(name, price, description);
  res.redirect(detailsUrl);


});

/* ADD an item to the favorite */
router.post('/addFavorite', (req, res, next)=> {
  console.log('Add favorite decoration');
  const email = req.session.login;
  const user = User.find(email);
  const userid = user.id_user;
  const nameItem = req.body.name;
  const priceItem = req.body.price;
  const descriptionItem = req.body.description;
  const idItemDeco = Decoration.findIdItemDeco(nameItem, priceItem, descriptionItem);
  console.log(idItemDeco);
  const checkedFavorite = req.body.favorite;
 
  
  if(checkedFavorite) {
    Decoration.saveFavorite(userid, idItemDeco);
  }
  
  res.redirect('/decorations/details?id=' + idItemDeco);
});

router.post('/deleteFavorite', (req, res, next) => {
  console.log('Delete favorite decoration');
  const email = req.session.login;
  const user = User.find(email);
  const userid = user.id_user;
  const nameItem = req.body.name;
  const priceItem = req.body.price;
  const descriptionItem = req.body.description;
  const idItemDeco = Decoration.findIdItemDeco(nameItem, priceItem, descriptionItem);
  const favoriteItem = Decoration.findFavorite(userid, idItemDeco);
  let isFavorite = false;

  if(favoriteItem != null){
    isFavorite = true;
  }
  else{
    isFavorite = false;
  }

  console.log(isFavorite)

  Decoration.deleteFavorite(userid, idItemDeco);
  res.redirect('/decorations/details?id=' + idItemDeco);

})


module.exports = router;