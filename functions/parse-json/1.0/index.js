const parseJson = async ({ input }) => {
  return {
    result: JSON.parse(input),
  };
};

export default parseJson;
