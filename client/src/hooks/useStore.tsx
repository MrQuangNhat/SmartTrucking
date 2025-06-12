import { useContext } from 'react';
import Context from '../store/Context';

export const useStore = () => {
    const { dataUser, dataCity } = useContext(Context) as { dataUser: any; dataCity: any };
    return { dataUser, dataCity };
};
