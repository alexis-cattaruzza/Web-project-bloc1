const express = require('express');
const router = express.Router();
const Curtain = require('../models/Curtain.js');
const User = require('../models/User.js');

/* GET curtains personalization page. */
router.get('/', (req, res, next) => {
  console.log("Curtains personalization page");
  const fabriclist = Curtain.allFabrics();
  res.render('curtains/curtainsPersonalization.hbs', { fabriclist });
});

/* GET curtains order page. */
router.get('/orders', (req, res, next) => {
  console.log("GET Curtains order page");
  /* Get informations and search the fabric in db */
  const width = req.query.width;
  const height = req.query.height;
  const fabricFound = Curtain.find(req.query.fabric);
  console.log("fabricFound " + JSON.stringify(fabricFound));
  /* If the choosen fabric exist, render quotation page */
  if (fabricFound) {
    const quotation = (width / 100 * height / 100) * fabricFound.price;
    res.render('curtains/curtainsOrders.hbs', { fabric: fabricFound.id_fabric, name: fabricFound.name, color: fabricFound.color, price: fabricFound.price, description: fabricFound.description, width: width, height: height, quotation: quotation.toFixed(2) });
  } else {
    res.redirect('/curtains');
  }
});

/* ADD a curtains order. */
router.post('/addOrder', (req, res, next) => {
  console.log("Add a curtains order");
  /* If logged in, get informations and create an order */
  if (req.session.login) {
    const email = req.session.login;
    const user = User.find(email);
    Curtain.addOrder({
      user: user.id_user,
      fabric: req.body.fabric,
      curtain_height: req.body.height,
      curtain_width: req.body.width,
      quotation: req.body.quotation,
    });
    console.log("Order added");
    res.redirect('/curtains');
  }
  res.redirect('/curtains');
});

/* GET curtains orders list page. */
router.get('/ordersList', (req, res, next) => {
  console.log("Curtains orders list page");
  /* If logged in,  check if admin, else check user : create the corresponding list */
  if (req.session.login) {
    let ordersList = null;
    if (req.session.admin) {
      console.log("Admin list");
      ordersList = Curtain.allOrders();
      res.render('curtains/curtainsOrdersList.hbs', { ordersList });
    } else {
      console.log("User list");
      const email = req.session.login;
      const user = User.find(email);
      let userid = user.id_user;
      ordersList = Curtain.allOrdersForUser(userid);
      res.render('curtains/curtainsOrdersList.hbs', { ordersList });
    }
  } else {
    res.redirect('/');
  }
});

/* Update the order status */
router.post('/updateOrderStatus', (req, res, next) => {
  console.log("Update the order status");
  if (req.session.admin) {
    /* Get informations and change them in db */
    const { order_number, status } = req.body;
    Curtain.updateStatus({ status, order_number });
    res.redirect('/curtains/ordersList');
  } else {
    res.redirect('/');
  }
});

module.exports = router;