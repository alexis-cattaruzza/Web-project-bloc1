const express = require('express');
const router = express.Router();

const User = require('../models/User.js');
const bcrypt = require('bcrypt');
const saltRounds = 10;

/* GET register page */
router.get('/register', (req, res, next) => {
  console.log("USERS REGISTER PAGE");
  if (req.session.login) {
    res.redirect("/");
  }
  res.render('users/register.hbs', { errors: req.session.errors });
  req.session.errors = null;
});

/* check password and add user */
router.post('/adduser', (req, res, next) => {
  console.log("USERS ADD");

  const password = req.body.userPassword;
  const passwordConfirmation = req.body.userPasswordConfirmation;
  const email = req.body.userEmail;

  const existingUser = User.find(req.body.userEmail);
  if (existingUser) {
    req.session.errors = "An account with this email already exists.";
    res.redirect('/users/register');
    return;
  }

  if (password.length < 8) {
    req.session.errors = "Password must contain at least 8 characters";
    res.redirect('/users/register');
    return;
  }

  if (!password.match(/[a-z]/)) {
    req.session.errors = "Password must contain at least one lowercase letter";
    res.redirect('/users/register');
    return;
  }

  if (!password.match(/[A-Z]/)) {
    req.session.errors = "Password must contain at least one uppercase letter";
    res.redirect('/users/register');
    return;
  }

  if (!password.match(/[0-9]/)) {
    req.session.errors = "Password must contain at least one number";
    res.redirect('/users/register');
    return;
  }

  if (password !== passwordConfirmation) {
    req.session.errors = "Passwords do not match";
    res.redirect('/users/register');
    return;
  }

  User.save({
    lastname: req.body.userLastName,
    firstname: req.body.userFirstName,
    email: req.body.userEmail,
    password: bcrypt.hashSync(req.body.userPassword, saltRounds)
  });

  console.log("password correct");
  req.session.login = req.body.userEmail;
  req.session.connected = true;
  const emailUser = req.session.login;
  const user = User.find(emailUser);

  console.log(req.session.connected);
  res.redirect('/');
});

/* GET login page */
router.get('/login', (req, res, next) => {
  console.log("USER LOGIN PAGE");
  if (req.session.login) {
    res.redirect("/");
  }
  res.render('users/login.hbs', { errors: req.session.errors });
  req.session.errors = null;
});

/* check login and password */
router.post('/loginuser', (req, res, next) => {
  console.log("USER LOGIN");
  const userFound = User.find(req.body.userEmail);
  
  console.log("User found" + JSON.stringify(userFound));
  if (userFound) {
    if (bcrypt.compareSync(req.body.userPassword, userFound.password)) {
      console.log("password correct");
      req.session.login = req.body.userEmail;
      req.session.idUser = userFound.id_user;
      req.session.connected = true;
      if (userFound.is_admin) {
        req.session.admin = true;
        res.redirect('/');
      } else {
        req.session.admin = false;
        res.redirect('/');
      }
    }
    else {
      console.log("Wrong password");
      req.session.errors = "Wrong password";
      res.redirect('/users/login');
    }
  }
  else {
    console.log("wrong email");
    req.session.errors = "Wrong email";
    res.redirect('/users/login');
  }
});

/* logout */
router.get('/logout', (req, res, next) => {
  console.log("USERS LOGOUT");
  if (req.session.login) {
    req.session.destroy();
    res.redirect("/");
  }
  res.redirect('/');
});

module.exports = router;