const webmethodsGetOne = async ({ name, params, baseUrl }) => {
  let id;

  if (params.conditions.length > 0) {
    params.conditions.forEach((condition) => {
      if (condition.operator === 'and') {
        condition.filters.forEach((filterCondition) => {
          if (filterCondition.field === 'id') {
            id = filterCondition.value;
          }

          if (filterCondition.operator === 'and') {
            filterCondition.filters.forEach((subFilterCondition) => {
              if (subFilterCondition.field === 'id') {
                id = subFilterCondition.value;
              }
            });
          }
        });
      }

      if (condition.field === 'id') {
        id = condition.value;
      }
    });
  }

  const response = await fetch(`${baseUrl}/${id}`, {
    headers: {
      Accept: 'application/json',
    },
  });

  const responseJson = await response.json();

  const record = params.select.reduce((recordValue, propertyName) => {
    recordValue[propertyName] = responseJson[propertyName] || null;
    return recordValue;
  }, {});

  return {
    response: record,
  };
};

export default webmethodsGetOne;
