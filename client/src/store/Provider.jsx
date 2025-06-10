import Context from './Context';
import CryptoJS from 'crypto-js';

import cookies from 'js-cookie';

import { useEffect, useState } from 'react';
import { requestAuth } from '../config/request';

import axios from 'axios';

export function Provider({ children }) {
    const [dataUser, setDataUser] = useState({});

    const fetchAuth = async () => {
        const res = await requestAuth();
        const bytes = CryptoJS.AES.decrypt(res.metadata.auth, import.meta.env.VITE_SECRET_CRYPTO);
        const originalText = bytes.toString(CryptoJS.enc.Utf8);
        const user = JSON.parse(originalText);
        setDataUser(user);
    };

    const [dataCity, setDataCity] = useState([]);

    const fetchCity = async () => {
        const res = await axios.get('https://open.oapi.vn/location/provinces?size=600');
        setDataCity(res.data.data);
    };

    useEffect(() => {
        fetchCity();
        const token = cookies.get('logged');

        if (!token) {
            return;
        }
        fetchAuth();
    }, []);

    return (
        <Context.Provider
            value={{
                dataUser,
                fetchAuth,
                dataCity,
            }}
        >
            {children}
        </Context.Provider>
    );
}
