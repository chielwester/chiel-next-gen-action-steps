const readJsonFile = async ({ fileURL: { url: fileurl } }) => {
  const response = await fetch(fileurl);

  const blob = await response.json();

  return {
    as: blob,
  };
  // const { buffer } = blob;
};

export default readJsonFile;
