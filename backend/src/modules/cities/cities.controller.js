// src/modules/cities/cities.controller.js

const citiesService = require("./cities.service");
const { sendSuccess } = require("../../utils/response");
const { parsePagination, buildMeta } = require("../../utils/paginate");

const searchCities = async (req, res, next) => {
  try {
    const pagination = parsePagination(req.query);
    const { cities, total } = await citiesService.searchCities(req.query, pagination);
    return sendSuccess(res, cities, 200, buildMeta(pagination.page, pagination.limit, total));
  } catch (err) {
    next(err);
  }
};

const getCity = async (req, res, next) => {
  try {
    const city = await citiesService.getCity(req.params.cityId);
    return sendSuccess(res, city);
  } catch (err) {
    next(err);
  }
};

module.exports = { searchCities, getCity };
