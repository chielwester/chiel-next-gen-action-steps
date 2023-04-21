export interface IBettyGetOneResponse {
  result: string | IBettyGetOneData;
}

export interface IBettyGetOneData {
  data?: {
    [name: string]: object;
  };
  errors?: [
    {
      extensions: {
        statusCode: number;
      };
      message: string;
    },
  ];
}
