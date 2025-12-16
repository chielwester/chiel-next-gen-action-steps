// eslint-disable-next-line complexity
const allHubspotGraphql = async ({
  leafV2Properties,
  name,
  params,
  properties,
  requiresAuthentication,
  propertyTypes,
  associationsV2,
  graphqlScope,
  primaryKeyName,
}) => {
  if (requiresAuthentication && !params.auth_info.user_id) {
    throw new Error('An authenticated user is required for this model');
  }
  // console.log('ASSOCIATIONS:', associationsV2);
  const apiKey = params.data_source_info.source.api_key;

  const sort = params.sort
    ? `${
        properties.find((property) => property.key === params.sort[0][0]).value
      }__${params.sort[1]}`
    : null;

  const propertyList = properties.map((property) => property.value);

  const requestOptions = {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
  };

  const filters = getFilterGroups(
    params.conditions,
    properties,
    propertyTypes || [],
  );
  requestOptions.method = 'POST';

  const filter = filters.reduce(
    (filter, condition) => ({ ...filter, ...condition }),
    {},
  );

  const primKey = primaryKeyName || 'hs_object_id';

  const query = `query My${name}Query {
    ${graphqlScope} {
      ${name}(limit: ${params.take || 10}, offset: ${
    params.skip || 0
  }, filter: ${queryfy(filter)}${sort ? `, orderBy: ${sort}` : ''}) {
        total
        items {
          ${primKey}
          ${propertyList.join(' ')}
          ${
            associationsV2 && associationsV2.length > 0
              ? `associations {
            ${associationsV2
              .map((association) =>
                association.value.split('.').reduceRight(
                  (prev, current) => `${current} {
                  ${prev}
                }`,
                ),
              )
              .join(' ')}
          }`
              : ''
          }
        }
      }
    }
  }`;

  console.log('QUERY', query);

  requestOptions.body = JSON.stringify({ query });
  const dataResponse = await fetch(
    'https://api.hubapi.com/collector/graphql',
    requestOptions,
  );
  const responseJson = await dataResponse.json();

  const totalCount = responseJson.data[graphqlScope][name].total;

  const items = responseJson.data[graphqlScope][name].items;

  return {
    response: {
      results: items.map((item) =>
        mapRecord(
          item,
          properties,
          params.select,
          leafV2Properties,
          propertyTypes,
          associationsV2,
          primKey,
        ),
      ),
      totalCount,
    },
  };
};

const mapRecord = (
  record,
  properties,
  selectedProperties,
  leafV2Properties,
  propertyTypes,
  associationsV2,
  primKey,
) => {
  const props = properties.reduce((currentMap, property) => {
    const leafV2Property =
      leafV2Properties &&
      leafV2Properties.find((prop) => prop.key === property.key);

    if (leafV2Property) {
      const propPath = leafV2Property.value.split('.');
      currentMap[property.key] = propPath.reduce((currentValue, pathItem) => {
        if (currentValue && currentValue[pathItem]) {
          return currentValue[pathItem];
        }
        return null;
      }, record);
    } else {
      currentMap[property.key] = record[property.value];
    }

    const propertyTypeFound = propertyTypes.find(
      (prop) => prop.key === property.key,
    );

    const propertyType = propertyTypeFound ? propertyTypeFound.value : '';

    if (propertyType === 'date' && currentMap[property.key]) {
      currentMap[property.key] = new Date(
        currentMap[property.key],
      ).toISOString();
    }

    if (
      propertyType === 'multicheckbox' &&
      Array.isArray(currentMap[property.key])
    ) {
      currentMap[property.key] = currentMap[property.key]
        .map((item) => item.label)
        .join('; ');
    }

    if (propertyType === 'string' && currentMap[property.key]) {
      currentMap[property.key] = currentMap[property.key].toString();
    }

    if (!currentMap[property.key]) {
      currentMap[property.key] = null;
    }
    return currentMap;
  }, {});

  const associationV2Props = associationsV2.reduce(
    (currentMap, associationProperty) => {
      const splitedPath = associationProperty.value.split('.');

      const value = splitedPath.reduce((current, path, currentIndex) => {
        if (currentIndex === 0) {
          return record.associations[path];
        }

        if (!current) {
          return null;
        }

        if (
          Array.isArray(current[path]) &&
          currentIndex < splitedPath.length - 1
        ) {
          return current[path][0];
        }

        return current[path];
      }, null);

      currentMap[associationProperty.key] = value;

      const propertyTypeFound = propertyTypes.find(
        (prop) => prop.key === associationProperty.key,
      );

      const propertyType = propertyTypeFound ? propertyTypeFound.value : '';

      if (propertyType === 'date' && currentMap[associationProperty.key]) {
        currentMap[associationProperty.key] = new Date(
          currentMap[associationProperty.key],
        ).toISOString();
      }

      if (
        propertyType === 'multicheckbox' &&
        Array.isArray(currentMap[associationProperty.key])
      ) {
        currentMap[associationProperty.key] = currentMap[
          associationProperty.key
        ]
          .map((item) => item.label)
          .join('; ');
      }

      if (propertyType === 'string' && currentMap[associationProperty.key]) {
        currentMap[associationProperty.key] =
          currentMap[associationProperty.key].toString();
      }

      return currentMap;
    },
    {},
  );

  selectedProperties.forEach((propertyInSelect) => {
    if (!props[propertyInSelect] && props[propertyInSelect] !== null) {
      props[propertyInSelect] = null;
    }
  });

  return {
    ...props,
    ...associationV2Props,
    id: parseInt(record[primKey]),
  };
};

const getFilterGroups = (conditions, properties, propertyTypes) => {
  if (!conditions) {
    return null;
  }

  const filters = conditions.reduce((previousValue, condition) => {
    if (condition.filters) {
      condition.filters.forEach((subCondition) => {
        if (subCondition.filters) {
          subCondition.filters.forEach((subSubCondition) => {
            if (
              subSubCondition.operator &&
              ['and', 'or', 'neq'].indexOf(subSubCondition.operator) === -1
            ) {
              previousValue.push(
                getCondition(subSubCondition, properties, propertyTypes),
              );
            }
          });
        }

        if (
          subCondition.operator &&
          ['and', 'or', 'neq'].indexOf(subCondition.operator) === -1
        ) {
          previousValue.push(
            getCondition(subCondition, properties, propertyTypes),
          );
        }
      });
    }

    if (
      condition.operator &&
      ['and', 'or', 'neq'].indexOf(condition.operator) === -1
    ) {
      previousValue.push(getCondition(condition, properties, propertyTypes));
    }

    return previousValue;
  }, []);

  return filters;
};

const getCondition = (condition, properties, propertyTypes) => {
  const propertyName = properties.find(
    (property) => property.key === condition.field,
  ).value;

  const propertyTypeFound = propertyTypes.find(
    (property) => property.key === condition.field,
  );

  const propertyType = propertyTypeFound ? propertyTypeFound.value : 'string';
  let conditionValue = condition.value;

  if (propertyType === 'date') {
    conditionValue = new Date(conditionValue).getTime();
  }

  const operatorName = {
    eq: 'eq',
    matches: 'contains',
    gt: 'gt',
    lt: 'lt',
    lteq: 'lte',
    gteq: 'gte',
    neq: 'neq',
    regex: 'contains',
    in: 'in',
  }[condition.operator];

  const hubspotFilter = {
    [`${propertyName}__${
      propertyName === 'hs_object_id' && operatorName === 'contains'
        ? 'eq'
        : operatorName
    }`]: conditionValue,
  };

  return hubspotFilter;
};

/**
 * Queryfy.
 *
 * Prep javascript objects for interpolation within graphql queries.
 *
 * @param {mixed} obj
 * @return template string.
 */
const queryfy = (obj) => {
  // Make sure we don't alter integers.
  if (typeof obj === 'number') {
    return obj;
  }

  if (Array.isArray(obj)) {
    const props = obj.map((value) => `${queryfy(value)}`).join(',');
    return `[${props}]`;
  }

  if (typeof obj === 'object') {
    const props = Object.keys(obj)
      .map((key) => `${key}:${queryfy(obj[key])}`)
      .join(',');
    return `{${props}}`;
  }

  return JSON.stringify(obj);
};

export default allHubspotGraphql;
