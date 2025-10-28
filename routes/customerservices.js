const express = require('express');
const router = express.Router();

const Ticket = require('../models/Ticket.js');
const User = require('../models/User.js');

const multer = require('multer');
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'public/images');
    },
    filename: function (req, file, cb) {
        const date = new Date();
        const uniquePrefix = date.getFullYear() + '-' + (date.getMonth() + 1) + 
        '-' + date.getDate() + '-' + date.getHours() + '-' + date.getMinutes() + 
        '-' + date.getSeconds();
        cb(null, uniquePrefix + '-' + file.originalname);
    }
})
const upload = multer({ storage: storage });

/* GET customer service page page. */
router.get('/', (req, res, next) => {
  console.log("customer service page");

  if(!req.session.connected)
    res.redirect("/");

  const email = req.session.login;
  const user = User.find(email);

  if(user.is_admin)
    res.redirect("/customerservices/ticketlist");

  const userid = user.id_user;
  const ticketlist = Ticket.getUserTicketList(userid);

  //GET the number of active ticket to know if there is no active ticket
  const nbactiveticket = Ticket.nbUserActiveTickets(userid);
  const nbclosedtickets = Ticket.nbUserClosedTickets(userid);

  res.render('customerservices/customerService.hbs', {ticketlist, nbactiveticket, nbclosedtickets});
});

/* Create a new ticket */
router.post('/newticket', upload.single('ticketpicture'),
  (req, res, next) => {
  console.log("NEW TICKET");

  const email = req.session.login;
  const actualUser = User.find(email);
  const id_ticket = Ticket.lastTicketId() + 1;

  //NEW ticket with image or without image
  if(req.file){
    Ticket.newticket({
      user: actualUser.id_user,
      subject: req.body.subject,
      picture: "/images/" + req.file.filename
    })
  } else {
    Ticket.newticket({
      user: actualUser.id_user,
      subject: req.body.subject,
      picture: null
    })
  }
  //SEND message
  Ticket.sendmessage({
    ticket: id_ticket,
    user: actualUser.id_user,
    message: req.body.message 
  })

  res.redirect("/customerservices/ticket?id=" + id_ticket);
});

/* GET ticket discussion page. */
router.get('/ticket', (req, res, next) => {
  console.log("customer service ticket discussion page");

  const ticketId = parseInt(req.query.id);
  const ticketFound = Ticket.find(ticketId);

  if(!req.session.connected || !ticketFound){
    res.redirect('/customerservices');
  }

  const messages = Ticket.messages(ticketFound.id_ticket);
  const ticketOwner = User.getUserWithId(ticketFound.user);
  const actualUser = User.find(req.session.login);
  const isadmin = actualUser.is_admin;

  if((ticketOwner.id_user != actualUser.id_user) && !actualUser.is_admin){
    res.redirect('/customerservices');
  } else {
    res.render('customerservices/ticket.hbs', {ticket: ticketFound, messages, user: ticketOwner, isadmin});
  }
});

/* GET ticket discussion page. */
router.get('/ticketlist', (req, res, next) => {
  console.log("Admin Ticket List Page");

  const actualUser = User.find(req.session.login);

  if(!req.session.connected || !actualUser.is_admin){
    res.redirect('/');
  }

  const ticketlist = Ticket.ticketList();
  const nbactivetickets = Ticket.nbActiveTickets();

  res.render('customerservices/ticketList.hbs', {ticketlist, nbactivetickets});
});

/* Send Message */
router.post('/sendmessage', (req, res, next) => {
  console.log("NEW Message");

  const actualUser = User.find(req.session.login);

  Ticket.sendmessage({
    ticket: req.body.ticketid,
    user: actualUser.id_user,
    message: req.body.message 
  })
  res.redirect("/customerservices/ticket?id=" + req.body.ticketid);
});

/* Close Ticket */
router.post('/closeticket', (req, res, next) => {
  console.log("CLOSE Ticket");

  Ticket.closeticket(req.body.ticketid)

  res.redirect("/customerservices/ticketlist");
});

module.exports = router;