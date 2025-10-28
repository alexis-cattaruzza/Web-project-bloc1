const express = require('express');
const router = express.Router();

const Home = require('../models/Home.js');

/* GET home page. */
router.get('/', (req, res) => {
  console.log("/");

  let numberItemsAvaible = Home.getNumberDecorations();
  let numberCurtainOrders = Home.getNumberCurtainsOrders();
  let numberTicketsClosed = Home.getNumberTicketsClosed();

  res.render('index.hbs', { numberItemsAvaible, numberCurtainOrders, numberTicketsClosed });
});


module.exports = router;