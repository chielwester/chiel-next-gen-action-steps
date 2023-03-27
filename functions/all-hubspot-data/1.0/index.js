const allHubspotData = async ({ name, params, properties }) => {
  console.log('PARAMS:', params);
  const apiKey = params.data_source_info.source.api_key;
  const take = params.take;

  const propertyList = properties.map((property) => property.value);

  const filters = getFilterGroups(params.conditions);
  console.log('FILTER GROUPS: ', filters);

  const requestOptions = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
  };

  if (filters.length) {
    requestOptions.method = 'POST';
    requestOptions.body = { filterGroups: [{ filters }] };
  }

  console.log('OPTIONS', requestOptions);
  const hubspotUrl = `https://api.hubapi.com/crm/v3/objects/${name}${
    filters.length > 0 ? '/search' : ''
  }?properties=${propertyList.join(',')}&limit=${take}`;

  const dataResponse = await fetch(hubspotUrl, requestOptions);

  const responseJson = await dataResponse.json();
  console.log('RESPONSE: ', responseJson);
  const totalCount = 20;

  // responseJson.paging.next
  //   ? params.skip + take + take
  //   : params.skip + take;

  return {
    response: {
      results: responseJson.results.map((record) =>
        mapRecord(record, properties),
      ),
      totalCount,
    },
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

const getFilterGroups = (conditions) => {
  if (!conditions) {
    return null;
  }

  const filters = conditions.reduce((previousValue, condition) => {
    const hubspotFilter = {
      propertyName: condition.field,
      value: condition.value,
      operator: { eq: 'EQ', matches: 'CONTAINS_TOKEN' }[condition.operator],
    };
    previousValue.push(hubspotFilter);
    return previousValue;
  }, []);

  return filters;
};

export default allHubspotData;
