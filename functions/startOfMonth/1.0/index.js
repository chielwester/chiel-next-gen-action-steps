import { startOfMonth as start } from 'date-fns';

const startOfMonth = async ({ date }) => {
  const startofmonth = start(new Date(date));

  return {
    result: startofmonth,
  };
};

export default startOfMonth;
