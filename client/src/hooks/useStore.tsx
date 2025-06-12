import { useContext } from 'react';
import Context from '../store/Context';

export const useStore = () => {
    const { dataUser, dataCity, fetchAuth } = useContext(Context) as {
        dataUser: any;
        dataCity: any;
        fetchAuth: () => Promise<void>;
    };
    return { dataUser, dataCity, fetchAuth };
};
