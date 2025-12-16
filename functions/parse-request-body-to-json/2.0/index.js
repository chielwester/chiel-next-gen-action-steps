const parseRequestBodyToJson = async ({ input }) => ({
  result: JSON.parse(input.body),
});

export default parseRequestBodyToJson;
