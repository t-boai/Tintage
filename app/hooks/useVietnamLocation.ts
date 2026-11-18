"use client";
import * as React from "react";

export interface VNLocation {
  id: string;
  name: string;
  name_en: string;
  full_name: string;
  full_name_en: string;
  latitude: string;
  longitude: string;
}

interface VNLocationResponse {
  error: number;
  error_text: string;
  data_name: string;
  data: VNLocation[];
}

const locationCache: Record<string, VNLocation[]> = {};

export function useVietnamLocation() {
  const [provinces, setProvinces] = React.useState<VNLocation[]>([]);
  const [districts, setDistricts] = React.useState<VNLocation[]>([]);
  const [wards, setWards] = React.useState<VNLocation[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);

  React.useEffect(() => {
    let isMounted = true;
    const fetchProvinces = async () => {
      if (locationCache["provinces"]) {
        setProvinces(locationCache["provinces"]);
        return;
      }
      setIsLoading(true);
      try {
        const res = await fetch("https://esgoo.net/api-tinhthanh/1/0.htm");
        const data: VNLocationResponse = await res.json();
        if (data.error === 0 && isMounted) {
          setProvinces(data.data);
          locationCache["provinces"] = data.data; // Lưu Cache
        }
      } catch (error) {
        console.error("Lỗi lấy Tỉnh/Thành:", error);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };
    fetchProvinces();
    return () => {
      isMounted = false;
    };
  }, []);

  const fetchDistricts = React.useCallback(async (provinceId: string) => {
    setDistricts([]);
    setWards([]);
    if (!provinceId) return;

    if (locationCache[`districts_${provinceId}`]) {
      setDistricts(locationCache[`districts_${provinceId}`]);
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch(
        `https://esgoo.net/api-tinhthanh/2/${provinceId}.htm`,
      );
      const data: VNLocationResponse = await res.json();
      if (data.error === 0) {
        setDistricts(data.data);
        locationCache[`districts_${provinceId}`] = data.data;
      }
    } catch (error) {
      console.error("Lỗi lấy Quận/Huyện:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchWards = React.useCallback(async (districtId: string) => {
    setWards([]);
    if (!districtId) return;

    if (locationCache[`wards_${districtId}`]) {
      setWards(locationCache[`wards_${districtId}`]);
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch(
        `https://esgoo.net/api-tinhthanh/3/${districtId}.htm`,
      );
      const data: VNLocationResponse = await res.json();
      if (data.error === 0) {
        setWards(data.data);
        locationCache[`wards_${districtId}`] = data.data;
      }
    } catch (error) {
      console.error("Lỗi lấy Phường/Xã:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    provinces,
    districts,
    wards,
    isLoading,
    fetchDistricts,
    fetchWards,
  };
}
