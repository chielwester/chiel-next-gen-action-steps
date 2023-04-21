/* eslint-disable no-restricted-syntax */
/* eslint-disable no-underscore-dangle */
import {
  IBettyGetAllData,
  IBettyGetAllResponse,
} from '../interfaces/RemoteBettyModel/IBettyGetAllResponse';
import {
  IBettyLoginData,
  IBettyLoginResponse,
} from '../interfaces/RemoteBettyModel/IBettyLoginResponse';
import FlatMapper from './FlatMapper';

export default class RemoteBettyModel {
  private static _queryFilter = '';

  public static async login(
    url: string,
    authProfileUuid: string,
    username: string,
    password: string,
  ): Promise<IBettyLoginResponse> {
    const loginQuery = {
      query: `mutation login {
        login(
          authProfileUuid: "${authProfileUuid}",
          username: "${username}",
          password: "${password}"
        )
        {
          jwtToken
          refreshToken
        }
      }`,
    };
    const options: object = this.createOptions(loginQuery);

    const response = await this.call(url, options);

    if (response.status === 200) {
      const result: IBettyLoginData = await response.json();
      return { result };
    }
    const result: string = await response.text();
    return { result };
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  public static createNestedFilter(filters: any): string {
    for (const item of filters) {
      if (item.filters) {
        this._queryFilter = `{_${item.operator}: [${this.createNestedFilter(
          item.filters,
        )}]},`;
      } else {
        const value =
          typeof item.value === 'object' ? item.value : `"${item.value}"`;
        this._queryFilter += `{${item.field}: {${item.operator}: ${value}}},`;
      }
    }
    return this._queryFilter;
  }

  public static createNestedFilterWithParentIds(
    filters,
    parentFields: Array<{ key: string; value: string }>,
  ): string {
    // eslint-disable-next-line no-restricted-syntax
    for (const item of filters) {
      if (item.filters) {
        this._queryFilter = `{_${
          item.operator
        }: [${this.createNestedFilterWithParentIds(
          item.filters,
          parentFields,
        )}]},`;
      } else {
        const value =
          typeof item.value === 'object' ? item.value : `"${item.value}"`;
        const parentField = parentFields.find(
          (field) => field.key === item.field,
        );
        if (parentField) {
          this._queryFilter += `{${parentField.value.toLowerCase()}:{id: {${
            item.operator
          }: ${value}}}},`;
        } else {
          this._queryFilter += `{${item.field}: {${item.operator}: ${value}}},`;
        }
      }
    }
    return this._queryFilter;
  }

  private static checkFlattenedParameters(
    properties: Array<string>,
    fieldMapping: Array<{ key: string; value: string }>,
  ) {
    properties.forEach((property) => {
      if (
        fieldMapping.filter((fieldMap) => fieldMap.key === property).length ===
        0
      )
        throw new Error(`Property ${property} has no field map`);
    });
  }

  private static fieldMappingToArray(
    fieldMapping: Array<{ key: string; value: string }>,
  ): Array<string> {
    const result: Array<string> = [];
    fieldMapping.forEach((fieldMap) => {
      if (result.includes(fieldMap.value)) result.push(fieldMap.value);
    });
    return result;
  }

  private static getFlattenedFieldMapLine(line: string, indentation = '') {
    const parts = line.split('.');
    const key = parts.shift();
    if (parts.length === 0) return `${indentation}${key}\n`;

    let result = `${indentation}${key} {\n`;
    result += this.getFlattenedFieldMapLine(
      parts.join('.'),
      `${indentation}  `,
    );
    result += `${indentation}}\n`;
    return result;
  }

  private static getFlattenedFieldMapping(fieldMap: Array<string>): string {
    return fieldMap.map((line) => this.getFlattenedFieldMapLine(line)).join('');
  }

  public static async getAllFlattened(
    url: string,
    model: string,
    token: string,
    properties: string[],
    conditions: object[],
    fieldMapping: Array<{ key: string; value: string }>,
  ) {
    this.checkFlattenedParameters(properties, fieldMapping);
    const flatProperties = this.getFlattenedFieldMapping(
      this.fieldMappingToArray(fieldMapping),
    );
    const flatFilter = FlatMapper.flattenConditions(conditions, fieldMapping);
  }

  public static async getAllWithParentIds(
    url: string,
    model: string,
    token: string,
    properties: string[],
    conditions: object[],
    parentFields: Array<{ key: string; value: string }>,
  ): Promise<IBettyGetAllResponse> {
    const filteredProperties: Array<string> = properties.filter(
      (value) =>
        parentFields.filter((parentField) => parentField.key === value)
          .length === 0,
    );

    parentFields.forEach((parentField) =>
      filteredProperties.push(`${parentField.value.toLowerCase()} { id }`),
    );

    const filter =
      conditions.length > 0
        ? `(where:${this.createNestedFilterWithParentIds(
            conditions,
            parentFields,
          )})`
        : '';

    const getAllQuery = {
      query: `{${model}${filter}{results {${filteredProperties.join(' ')}}}}`,
    };

    const options: any = this.createOptions(getAllQuery, token);
    const response = await this.call(url, options);

    if (response.status === 200) {
      const result: IBettyGetAllData = await response.json();
      return { result };
    }
    const result: string = await response.text();
    return { result };
  }

  public static async getAll(
    url: string,
    model: string,
    token: string,
    properties: string[],
    conditions: object[],
  ): Promise<IBettyGetAllResponse> {
    const filter =
      conditions.length > 0
        ? `(where:${this.createNestedFilter(conditions)})`
        : '';

    console.log('filter', filter);

    const getAllQuery = {
      query: `{${model}${filter}{results {${properties.join(' ')}}}}`,
    };

    console.log('getAllQuery', getAllQuery);
    const options = this.createOptions(getAllQuery, token);
    const response = await this.call(url, options);

    if (response.status === 200) {
      const result: IBettyGetAllData = await response.json();
      return { result };
    }
    const result: string = await response.text();
    return { result };
  }

  private static createOptions(query: object, token?: string): object {
    return {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json;charset=utf-8',
        accept: 'application/json',
        Authorization: token ? `Bearer ${token}` : '',
      },
      body: JSON.stringify(query),
    };
  }

  private static async call(
    url: string,
    options: object = {},
  ): Promise<Response> {
    const response: Response = await fetch(url, options);
    return response;
  }
}
