const fetchSamlAttribute = async ({ samlProfile, attributeName }) => {
  return {
    result: samlProfile.profile[attributeName],
  };
};

export default fetchSamlAttribute;
