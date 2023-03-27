const getOneHubspotRecord = async ({ name, params, properties }) => {
  const apiKey = params.data_source_info.source.api_key;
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

  if (!id) {
    return null;
  }

  const propertyList = properties.map((property) => property.value);

  const hubspotUrl = `https://api.hubapi.com/crm/v4/objects/${name}/${id}?properties=${propertyList.join(
    ',',
  )}`;

  const dataResponse = await fetch(hubspotUrl, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
  });

  const responseJson = await dataResponse.json();

  return {
    response: mapRecord(responseJson, properties),
  };
};

const mapRecord = (record, properties) => {
  const props = properties.reduce((currentMap, property) => {
    currentMap[property.key] = record.properties[property.value];
    return currentMap;
  }, {});

  return {
    id: parseInt(record.id),
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    ...props,
  };
};

export default getOneHubspotRecord;
