/** public/haru/ 안 그림의 주소. 사이트가 하위 폴더에 있어도 열리도록 항상 이 함수를 거친다. */
export const img = (file: string) => `${import.meta.env.BASE_URL}haru/${file}`;
