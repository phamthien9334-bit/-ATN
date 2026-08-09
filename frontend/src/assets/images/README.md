# Thư mục chứa ảnh (Assets Images)

Bạn có thể lưu các hình ảnh tại đây để sử dụng thông qua `import` trong React.

## Cách sử dụng trong code:
```jsx
import caySanImg from '../assets/images/cay-san.jpg';

function MyComponent() {
  return <img src={caySanImg} alt="Cây sắn" />;
}
```
Lợi ích của việc để ảnh ở đây là Vite sẽ tự động tối ưu hóa (optimize) và băm tên file (hash) khi build ra sản phẩm cuối cùng.
