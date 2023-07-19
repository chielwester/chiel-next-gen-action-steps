const calculateTravelTime = async ({
  apiKey,
  origin,
  destination,
  mode,
  trafficModel,
}) => {
  const url = `https://maps.googleapis.com/maps/api/distancematrix/json?destinations=${destination}&origins=${origin}&mode=${mode}&key=${apiKey}`;

  const matrixResponse = await fetch(url);
  if (matrixResponse.ok) {
    const resultJson = await matrixResponse.json();

    if (resultJson.rows.length) {
      const firstResult = resultJson.rows[0].elements[0];
      return {
        distance: firstResult.distance.value,
        duration: firstResult.duration.value,
        status: firstResult.status,
      };
    }

    return {
      distance: 0,
      duration: 0,
      status: 'NOT_FOUND',
    };
  }
  const result = await matrixResponse.json();
  console.log('ERROR', result);
  return {
    distance: 0,
    duration: 0,
    status: 'NOT_FOUND',
  };
};

export default calculateTravelTime;
