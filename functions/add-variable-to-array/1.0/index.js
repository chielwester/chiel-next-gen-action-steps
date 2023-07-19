const addVariableToArray = async ({ collection, item }) => {
  collection.push(item);
  return {
    result: collection,
  };
};

export default addVariableToArray;
