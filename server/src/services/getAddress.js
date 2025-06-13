const axios = require('axios');

function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // Bán kính Trái Đất (km)
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

// Hàm lấy tọa độ từ tên địa điểm (sử dụng Nominatim - miễn phí)
async function getCoordinates(placeName) {
    try {
        // Thêm "Vietnam" để có kết quả chính xác hơn
        const searchQuery = `${placeName}, Vietnam`;

        const response = await axios.get('https://nominatim.openstreetmap.org/search', {
            params: {
                q: searchQuery,
                format: 'json',
                limit: 1,
                addressdetails: 1,
            },
            headers: {
                'User-Agent': 'Distance Calculator App', // Nominatim yêu cầu User-Agent
            },
        });

        if (response.data.length > 0) {
            const result = response.data[0];
            return {
                lat: parseFloat(result.lat),
                lon: parseFloat(result.lon),
                display_name: result.display_name,
            };
        } else {
            throw new Error(`Không tìm thấy địa điểm: ${placeName}`);
        }
    } catch (error) {
        console.error(`Lỗi khi tìm tọa độ cho "${placeName}":`, error.message);
        return null;
    }
}

// Hàm chính tính khoảng cách giữa 2 địa điểm
async function getDistanceBetweenPlaces(place1, place2) {
    try {
        console.log(`Đang tìm tọa độ cho "${place1}"...`);
        const coord1 = await getCoordinates(place1);

        if (!coord1) {
            return null;
        }

        console.log(`Đang tìm tọa độ cho "${place2}"...`);
        const coord2 = await getCoordinates(place2);

        if (!coord2) {
            return null;
        }

        // Tính khoảng cách
        const distance = calculateDistance(coord1.lat, coord1.lon, coord2.lat, coord2.lon);

        return {
            from: {
                name: place1,
                coordinates: `${coord1.lat}, ${coord1.lon}`,
                full_name: coord1.display_name,
            },
            to: {
                name: place2,
                coordinates: `${coord2.lat}, ${coord2.lon}`,
                full_name: coord2.display_name,
            },
            distance: Math.round(distance * 100) / 100, // Làm tròn 2 chữ số thập phân
        };
    } catch (error) {
        console.error('Lỗi khi tính khoảng cách:', error.message);
        return null;
    }
}

// Hàm sử dụng dễ dàng
async function calculateDistanceSimple(place1, place2) {
    console.log(place1, place2);
    const result = await getDistanceBetweenPlaces(place1, place2);

    if (result) {
        return result.distance;
    } else {
        console.log('Không thể tính được khoảng cách!');
        return null;
    }
}

module.exports = {
    calculateDistanceSimple,
};
