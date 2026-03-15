export const findOne = ({ model, filters = {}, select = "" }) => {
  return model.findOne(filters).select(select);
};

export const create = ({ model, options }) => {
  return model.create(options);
};

export const findById = ({ model, id, select = "" }) => {
  return model.findById(id).select(select);
};
