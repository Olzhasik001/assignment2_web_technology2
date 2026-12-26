const express = require('express');
const controller = require('../controllers/recipes.controller');
const validate = require('../middleware/validate');
const methodNotAllowed = require('../middleware/methodNotAllowed');
const { validateRecipe } = require('../models/recipes.model');

const router = express.Router();

router
  .route('/')
  .get(controller.list)
  .post(validate(validateRecipe), controller.create)
  .all(methodNotAllowed('GET, POST'));

router
  .route('/:id')
  .get(controller.getById)
  .put(validate(validateRecipe), controller.replace)
  .patch(validate(validateRecipe, { partial: true }), controller.update)
  .delete(controller.remove)
  .all(methodNotAllowed('GET, PUT, PATCH, DELETE'));

module.exports = router;
