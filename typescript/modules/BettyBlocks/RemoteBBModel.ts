/* eslint-disable no-restricted-syntax */
/* eslint-disable no-underscore-dangle */
import { isTemplateExpression } from 'typescript';
import {
  IBettyGetAllData,
  IBettyGetAllResponse,
} from '../../interfaces/RemoteBettyModel/IBettyGetAllResponse';
import {
  IBettyLoginData,
  IBettyLoginResponse,
} from '../../interfaces/RemoteBettyModel/IBettyLoginResponse';
import {
  IBettyGetOneData,
  IBettyGetOneResponse,
} from '../../interfaces/RemoteBettyModel/IBettyGetOneResponse';
import { IParams } from '../../interfaces/RemoteModel/IParams';
import { FetchErrorResponse, ParameterMap, RemoteModel } from './RemoteModel';

export default class RemoteBBModel extends RemoteModel {
  protected _fieldMap: Array<{ key: string; value: string }> = [];

  protected _queryFilter = '';

  set fieldMap(fieldMap: Array<{ key: string; value: string }>) {
    this._fieldMap = fieldMap;
  }

  protected _url = '';

  protected _token = '';

  constructor(
    name: string,
    params: IParams,
    appUuid: string,
    appIdentifier: string,
    debug = false,
    token = '',
  ) {
    super(name, params, debug);
    this._modelName = 'RemoteBBModel';
    this._url = `https://${appIdentifier}/api/runtime/${appUuid}`;
    this._token = token;
  }

  private static remoteResultsToString = (obj: object): string =>
    Object.entries(obj)
      .map(([key, value]) => {
        if (Object.keys(value).length > 0) {
          return `${key} { ${this.remoteResultsToString(value)} }`;
        }
        return key;
      })
      .join(' ');

  static createRemoteResultsFromPaths(paths: ParameterMap = []): string {
    const result = {};
    paths.forEach((item) => {
      const parts = item.value.split('.');
      parts.reduce((obj, key) => {
        if (!obj[key]) {
          // eslint-disable-next-line no-param-reassign
          obj[key] = {};
        }
        return obj[key];
      }, result);
    });
    return this.remoteResultsToString(result);
  }

  public createNestedFilterWithPaths(
    conditions: any,
    paths: ParameterMap = [],
  ): string {
    for (const condition of conditions) {
      if (condition.filters) {
        this._queryFilter = `{_${
          condition.operator
        }: [${this.createNestedFilterWithPaths(condition.filters, paths)}]}`;
      } else {
        const value =
          typeof condition.value === 'string'
            ? `"${condition.value}"`
            : condition.value;
        const fieldParameters = paths.find(
          (path) => path.key === condition.field,
        );
        if (fieldParameters) {
          const statement = fieldParameters.value
            .split('.')
            .reverse()
            .reduce((acc, key) => `{${key}: ${acc || `{eq: ${value} }`} }`, '');
          this._queryFilter += `${statement},`;
        } else {
          this._queryFilter += `{${condition.field}: {${condition.operator}: ${value}}},`;
        }
      }
    }
    return this._queryFilter;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  protected createNestedFilter(filters: any): string {
    for (const item of filters) {
      if (item.filters) {
        this._queryFilter = `{_${item.operator}: [${this.createNestedFilter(
          item.filters,
        )}]},`;
      } else {
        const value =
          typeof item.value === 'object' ? item.value : `"${item.value}"`;
        const remoteField = this.remoteFields[item.field] || null;
        if (remoteField) {
          this._queryFilter += `{${remoteField.model.toLowerCase()}:{${
            remoteField.property
          }: {${item.operator}: ${value}}}},`;
        } else {
          this._queryFilter += `{${item.field}: {${item.operator}: ${value}}},`;
        }
      }
    }
    return this._queryFilter;
  }

  protected static createOptions(query: object, token?: string): object {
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

  public async login(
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
    const options: object = RemoteBBModel.createOptions(loginQuery);
    const response: Response | FetchErrorResponse = await this.call(
      this._url,
      options,
    );
    if (response instanceof Response && response.status === 200) {
      const result: IBettyLoginData = await response.json();
      return { result };
    }
    const result: string = await response.text();
    return {
      result: {
        errors: [
          {
            extensions: {
              statusCode: 401,
            },
            message: result,
          },
        ],
      },
    };
  }

  private getResultFields(): Array<string> {
    const remoteResultFields: { [key: string]: Array<string> } = {};
    Object.keys(this.remoteFields).forEach((key) => {
      const remoteResultField =
        remoteResultFields[this.remoteFields[key].model] || undefined;
      if (remoteResultField) {
        remoteResultField.push(this.remoteFields[key].property);
      } else {
        remoteResultFields[this.remoteFields[key].model] = [
          this.remoteFields[key].property,
        ];
      }
    });
    const fields: Array<string> = Object.keys(remoteResultFields).map(
      (key) => `${key} { ${remoteResultFields[key].join(' ')} }`,
    );
    return [...this.localFields, ...fields];
  }

  // eslint-disable-next-line class-methods-use-this
  private remapPathEntry(item: object, fieldMap: ParameterMap): object {
    const result = {};
    this.params.select.forEach((field) => {
      this.debug(`remapPathEntry - [${field}] processing`);
      const fieldMapEntry = fieldMap.find((entry) => entry.key === field);
      if (fieldMapEntry) {
        const keys = fieldMapEntry.value.split('.');
        let value: any = item;
        for (const key of keys) {
          if (value === undefined) break;
          if (value === null) break;
          if (typeof value !== 'object') break;
          if (Object.prototype.hasOwnProperty.call(value, key)) {
            value = value[key];
          } else {
            break;
          }
        }
        result[fieldMapEntry.key] = value || null;
      } else {
        result[field] = item[field] || null;
      }
    });
    this.debug('WAT IS DIT?', result);
    return result;
  }

  private remapPathEntries(
    items: Array<object>,
    fieldMap: ParameterMap,
  ): Array<object> {
    const result: Array<object> = [];
    items.forEach((item) => {
      result.push(this.remapPathEntry(item, fieldMap));
    });
    return result;
  }

  private remapEntry(item: object): object {
    const mappedItem: object = {};
    const properties = Object.keys(item);
    properties.forEach((key) => {
      if (typeof item[key] !== 'object') {
        mappedItem[key] = item[key];
      } else {
        let isMapped = false;
        for (const remoteKey of Object.keys(this.remoteFields)) {
          const remoteField = this.remoteFields[remoteKey];
          if (
            remoteField.model === key &&
            Object.prototype.hasOwnProperty.call(
              item[key],
              remoteField.property,
            )
          ) {
            mappedItem[remoteKey] = item[key][remoteField.property];
            isMapped = true;
          }
        }
        if (!isMapped) {
          this.debug(`remapEntry - [${key} | ${item[key]}] - MAPPING FAILED`);
        }
      }
    });
    return mappedItem;
  }

  private remapAllResponse(result: IBettyGetAllData) {
    this.debug('remapAllResponse - START');
    const mappedData: Array<object> = [];
    if (
      result.data &&
      result.data[this.name] &&
      result.data[this.name].results
    ) {
      result.data[this.name].results.forEach((item) => {
        this.debug(`remapAllResponse - Remapping [${item}]`);
        const mappedItem = this.remapEntry(item);
        mappedData.push(mappedItem);
      });
      // eslint-disable-next-line no-param-reassign
      result.data[this.name].results = mappedData;
    }
    this.debug('remapAllResponse - END');
  }

  private remapOneResponse(result: IBettyGetOneData) {
    this.debug('remapOneResponse - START');
    const mappedData: Array<object> = [];
    if (result.data && result.data[this.name]) {
      const item = result.data[this.name];

      this.debug(`remapOneResponse - Remapping [${item}]`);
      const mappedItem = this.remapEntry(item);
      mappedData.push(mappedItem);

      // eslint-disable-next-line no-param-reassign
      result.data[this.name] = mappedItem;
    }
    this.debug('remapOneResponse - END');
  }

  async getAllWithPath(fieldMap: ParameterMap): Promise<IBettyGetAllResponse> {
    this.debug(`getAllWithPaths - START`);
    const filter =
      this.params.conditions && this.params.conditions.length > 0
        ? `(where:${this.createNestedFilterWithPaths(
            this.params.conditions,
            fieldMap,
          )})`
        : '';
    const resultFields = `${this.params.select
      .map((field) =>
        fieldMap.find((item) => item.key === field) === undefined ? field : '',
      )
      .join(' ')} ${RemoteBBModel.createRemoteResultsFromPaths(
      fieldMap,
    )}`.trim();
    const query = {
      query: `{${this.name}${filter}{results {${resultFields}}}}`,
    };
    const options = RemoteBBModel.createOptions(query, this._token);
    const response = await this.call(this._url, options);
    if (response.ok && response.status === 200) {
      const result: IBettyGetAllData = await response.json();
      this.debug(`getAllWithPaths - FOUND - RESULT`, JSON.stringify(result));
      if (
        result.data &&
        result.data[this.name] &&
        result.data[this.name].results &&
        result.data[this.name].results.length > 0
      ) {
        this.debug(`RESULTS - [${result.data[this.name].results}]`);
        if (fieldMap.length > 0) {
          result.data[this.name].results = this.remapPathEntries(
            result.data[this.name].results,
            fieldMap,
          );
        }
      }
      this.debug(`getAllWithPaths - END - RESULT`, JSON.stringify(result));
      return { result };
    }
    const result: string = await response.text();
    this.debug(`getAllWithPaths - END - ERROR`, result);
    return { result };
  }

  async getAll(): Promise<IBettyGetAllResponse> {
    this.debug(`getAll - START`);

    const filter =
      this.params.conditions && this.params.conditions.length > 0
        ? `where:${this.createNestedFilter(this.params.conditions)}`
        : '';
    this.debug(`getAll - FILTER - [${filter}]`);

    const skip = this.params.skip || 0;
    const take = this.params.take || 20;

    const query = {
      query: `{${this.name}(${
        filter.length ? `${filter},` : ''
      } skip: ${skip}, take: ${take}){results {${this.getResultFields().join(
        ' ',
      )}} totalCount }}`,
    };
    this.debug(`getAll - QUERY - [${JSON.stringify(query)}]`);

    const options = RemoteBBModel.createOptions(query, this._token);
    const response = await this.call(this._url, options);

    if (response.ok && response.status === 200) {
      const result: IBettyGetAllData = await response.json();
      if (Object.keys(this.remoteFields).length > 0) {
        this.remapAllResponse(result);
      }
      this.debug(`getAll - END - RESULT`, JSON.stringify(result));
      return { result };
    }
    const result: string = await response.text();
    this.debug(`getAll - END - ERROR`, result);
    return { result };
  }

  async getOne(): Promise<IBettyGetOneResponse> {
    this.debug(`getOne - START`);

    const filter =
      this.params.conditions && this.params.conditions.length > 0
        ? `(where:${this.createNestedFilter(this.params.conditions)})`
        : '';
    this.debug(`getOne - FILTER - [${filter}]`);

    const query = {
      query: `{${this.name}${filter}{${this.getResultFields().join(' ')}}}`,
    };
    this.debug(`getOne - QUERY - [${JSON.stringify(query)}]`);

    const options = RemoteBBModel.createOptions(query, this._token);
    const response = await this.call(this._url, options);

    if (response.ok && response.status === 200) {
      const result: IBettyGetOneData = await response.json();
      if (Object.keys(this.remoteFields).length > 0) {
        this.remapOneResponse(result);
      }
      this.debug(`getOne - END - RESULT`, JSON.stringify(result));
      return { result };
    }
    const result: string = await response.text();
    this.debug(`getOne - END - ERROR`, result);
    return { result };
  }
}
