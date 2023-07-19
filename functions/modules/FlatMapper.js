/* eslint-disable prefer-const */
/* eslint-disable no-plusplus */
/* eslint-disable no-else-return */
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-restricted-syntax */
/* eslint-disable no-underscore-dangle */
import cloneDeep from 'lodash/cloneDeep';
class FlatMapper {
    static set map(newMap) {
        this._map = newMap;
    }
    static flattenResult(object, parentObject, parentArray, parentKey = '') {
        const arrays = Object.entries(object)
            .filter((entry) => Array.isArray(entry[1]))
            .map((entry) => entry[0]);
        const values = Object.entries(object)
            .filter((entry) => !Array.isArray(entry[1]))
            .map((entry) => entry[0]);
        const currentObject = cloneDeep(parentObject);
        for (const key of values) {
            const currentKey = parentKey
                ? `${parentKey}${this._pathDelimiter}${key}`
                : key;
            currentObject[currentKey] = object[key];
        }
        for (const key of arrays) {
            const currentKey = parentKey
                ? `${parentKey}${this._pathDelimiter}${key}`
                : key;
            for (const item of object[key])
                this.flattenResult(item, currentObject, parentArray, currentKey);
        }
        if (arrays.length === 0) {
            parentArray.push(currentObject);
        }
    }
    static flattenConditions(conditions, keys) {
        const where = conditions.reduce((acc, filter) => {
            const andFilters = filter.filters.map((filterItem) => {
                const key = keys
                    .find((k) => k.key === filterItem.field)
                    .value.split('.');
                let objectContainer = {};
                objectContainer[key[key.length - 1]] = {};
                objectContainer[key[key.length - 1]][filterItem.operator] =
                    filterItem.value;
                for (let iteratorIndex = key.length - 2; iteratorIndex >= 0; iteratorIndex--) {
                    let operatorSubContainer = {};
                    operatorSubContainer[key[iteratorIndex]] = objectContainer;
                    objectContainer = operatorSubContainer;
                }
                return objectContainer.client;
            });
            acc._and = andFilters;
            return acc;
        }, {});
        return `{_and: [${where._and
            .map((filter) => JSON.stringify(filter).replace(/"([^"]+)":/g, '$1:'))
            .join(', ')}]}`;
    }
}
FlatMapper._map = {};
FlatMapper._pathDelimiter = '.';
export default FlatMapper;
