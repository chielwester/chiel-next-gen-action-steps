const fetchKeyFromJson = async ({ json, key }) => ({ result: json[key] });

export default fetchKeyFromJson;
