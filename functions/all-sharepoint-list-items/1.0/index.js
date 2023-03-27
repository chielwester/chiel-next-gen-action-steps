const allSharepointListItems = async ({
  listId,
  params,
  accessToken,
  properties,
}) => {
  const { select } = params;

  const queryPropertyList = select.map((selectProperty) => {
    return properties.find((property) => {
      return property.key == selectProperty;
    }).value;
  });

  const requestUrl = `https://graph.microsoft.com/v1.0/sites/root/lists/${listId}/items?$expand=fields($select=${queryPropertyList.join(
    ',',
  )})`;

  const response = await fetch(requestUrl, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const responseJson = await response.json();

  return {
    response: {
      results: responseJson.value.map((item) => {
        return params.select.reduce((record, selectProperty) => {
          record[selectProperty] =
            item.fields[
              properties.find((property) => property.key === selectProperty)
                .value
            ] || null;
          return record;
        }, {});
      }),
      totalCount: responseJson.value.length,
    },
  };
};

export default allSharepointListItems;
