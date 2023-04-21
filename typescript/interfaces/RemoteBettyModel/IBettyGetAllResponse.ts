export interface IBettyGetAllResponse {
  result: string | IBettyGetAllData;
}

export interface IBettyGetAllData {
  data?: {
    [name: string]: {
      results: object[];
      totalCount: number;
    };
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
