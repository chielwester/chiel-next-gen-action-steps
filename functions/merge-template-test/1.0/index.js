import templayed from './templayed';

const mergeTemplateTest = async ({ templateText, variables }) => {
  const template = templateText;

  const variableMap = variables.reduce((previousValue, currentValue) => {
    previousValue[currentValue.key] = currentValue.value;
    return previousValue;
  }, {});

  const result = templayed(template)(variableMap);

  return { result };
};

export default mergeTemplateTest;
