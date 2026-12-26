const recipes = require('../models/recipes.model');
const sendError = require('../utils/sendError');

const sendRecipe = (res, recipe) =>
  recipe ? res.json({ data: recipe }) : sendError(res, 404, 'Recipe not found');

async function list(req, res) {
  // a repeated ?difficulty= arrives as an array, so take the first value
  const [difficulty] = [req.query.difficulty].flat();
  const records = await recipes.findAll(difficulty);
  res.json({ count: records.length, data: records });
}

async function getById(req, res) {
  sendRecipe(res, await recipes.findById(req.params.id));
}

async function create(req, res) {
  const recipe = await recipes.create(req.body);
  res.status(201).set('Location', `${req.baseUrl}/${recipe.id}`).json({ data: recipe });
}

async function replace(req, res) {
  sendRecipe(res, await recipes.replace(req.params.id, req.body));
}

async function update(req, res) {
  sendRecipe(res, await recipes.update(req.params.id, req.body));
}

async function remove(req, res) {
  const deleted = await recipes.remove(req.params.id);
  if (!deleted) return sendError(res, 404, 'Recipe not found');
  res.status(204).end();
}

module.exports = { list, getById, create, replace, update, remove };
