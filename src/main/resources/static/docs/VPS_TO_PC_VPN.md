# Hướng dẫn Kết nối VPN giữa macOS và VPS Linux

## 1. Chọn Giải pháp VPN

### Tùy chọn 1: WireGuard (Khuyên dùng - Nhanh, Hiện đại)
### Tùy chọn 2: OpenVPN (Phổ biến, Ổn định)
### Tùy chọn 3: Tailscale (Đơn giản, Zero-config)

---

## 2. Cách nhanh nhất: Sử dụng WireGuard

### Bước 1: Chuẩn bị trên VPS Linux

#### 1.1 Cài đặt WireGuard
```bash
# Trên Ubuntu/Debian
sudo apt update
sudo apt install wireguard wireguard-tools

# Trên CentOS/RHEL
sudo yum install epel-release
sudo yum install wireguard-tools
sudo modprobe wireguard
```

#### 1.2 Tạo thư mục và tạo khóa
```bash
cd /etc/wireguard
sudo umask 077
sudo wg genkey | sudo tee privatekey | wg pubkey > publickey
cat privatekey
cat publickey
```

#### 1.3 Tạo file cấu hình Server
```bash
sudo nano /etc/wireguard/wg0.conf
```

Thêm nội dung sau (thay thế IP của bạn):
```
[Interface]
Address = 10.0.0.1/24
ListenPort = 51820
PrivateKey = <PRIVATE_KEY_VPS>

[Peer]
PublicKey = <PUBLIC_KEY_MAcOs>
AllowedIPs = 10.0.0.2/32
```

#### 1.4 Bật IP Forwarding
```bash
sudo sysctl -w net.ipv4.ip_forward=1
echo "net.ipv4.ip_forward=1" | sudo tee -a /etc/sysctl.conf
sudo sysctl -p
```

#### 1.5 Khởi động WireGuard trên VPS
```bash
sudo systemctl enable wg-quick@wg0
sudo systemctl start wg-quick@wg0
sudo systemctl status wg-quick@wg0
```

#### 1.6 Kiểm tra nghe port
```bash
sudo ss -ulnp | grep 51820
```

---

### Bước 2: Thiết lập trên macOS

#### 2.1 Cài đặt WireGuard
```bash
# Sử dụng Homebrew
brew install wireguard-tools
```

Hoặc tải ứng dụng từ: https://www.wireguard.com/install/

#### 2.2 Tạo khóa cho macOS
```bash
# Trên macOS, bạn có thể sử dụng Terminal
wg genkey | tee privatekey_macos | wg pubkey > publickey_macos
cat privatekey_macos
cat publickey_macos
```

#### 2.3 Tạo file cấu hình Client (macOS)
Tạo file `wg0.conf` trên macOS:
```
[Interface]
PrivateKey = <PRIVATE_KEY_MAcOs>
Address = 10.0.0.2/24
DNS = 8.8.8.8, 8.8.4.4

[Peer]
PublicKey = <PUBLIC_KEY_VPS>
AllowedIPs = 10.0.0.0/24
Endpoint = <VPS_IP_ADDRESS>:51820
PersistentKeepalive = 25
```

#### 2.4 Thêm cấu hình vào WireGuard App
- Mở ứng dụng WireGuard
- Nhấp "Add Empty Tunnel"
- Copy-paste nội dung của `wg0.conf`
- Hoặc import trực tiếp file

---

## 3. Phương pháp thay thế: OpenVPN

### Trên VPS Linux

#### 3.1 Cài đặt OpenVPN
```bash
sudo apt install openvpn easy-rsa
```

#### 3.2 Sao chép mẫu cấu hình
```bash
sudo cp -r /usr/share/easy-rsa /etc/openvpn/
cd /etc/openvpn/easy-rsa
sudo ./easyrsa init-pki
```

#### 3.3 Xây dựng CA
```bash
sudo ./easyrsa build-ca nopass
sudo ./easyrsa gen-req server nopass
sudo ./easyrsa sign-req server server
sudo ./easyrsa gen-dh
sudo ./easyrsa gen-req client nopass
sudo ./easyrsa sign-req client client
```

#### 3.4 Tạo TLS Key
```bash
sudo openvpn --genkey --secret /etc/openvpn/pki/ta.key
```

---

## 4. Cách đơn giản nhất: Sử dụng Tailscale

### Bước 1: Trên VPS Linux
```bash
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up
```

### Bước 2: Trên macOS
```bash
brew install tailscale
tailscale up
```

### Ưu điểm:
- Không cần cấu hình thủ công
- Tự động firewall traversal
- NAT punch-through
- Dashboard web

---

## 5. Kiểm tra kết nối

### Sau khi kết nối VPN:
```bash
# Kiểm tra IP VPN
ifconfig | grep -A 1 "inet 10"

# Test ping tới VPS
ping 10.0.0.1

# Test kết nối
nc -zv <VPS_IP> 51820
```

---

## 6. Xử lý sự cố

### VPS không nghe cổng:
```bash
sudo ufw allow 51820/udp
sudo firewall-cmd --add-port=51820/udp --permanent
```

### macOS không kết nối:
- Kiểm tra file cấu hình VPN
- Xác nhận Public Key từ VPS
- Test với `wg show`

### Traffic không đi qua VPN:
- Kiểm tra `AllowedIPs` trong cấu hình
- Xác nhận IP Forwarding trên VPS: `cat /proc/sys/net/ipv4/ip_forward`

---

## 7. Bảo mật

### Cấp quyền tệp đúng cách:
```bash
sudo chown root:root /etc/wireguard/wg0.conf
sudo chmod 600 /etc/wireguard/wg0.conf
```

### Cập nhật hệ thống:
```bash
sudo apt update && sudo apt upgrade
```

---

## Lưu ý quan trọng:
1. Ghi lại tất cả các Public/Private Keys
2. Sao lưu file cấu hình
3. Mở Firewall trên VPS (cổng 51820 cho WireGuard)
4. Chạy `sudo systemctl status wg-quick@wg0` để kiểm tra trạng thái

---

## 8. SSH trực tiếp lên VPS từ VS Code

### Thông tin VPS:
- **IP:** your-server.example.com
- **User:** root
- **Password:** your-ssh-password
- **Port:** 22 (mặc định)

### Cách 1: SSH qua Terminal trong VS Code (Nhanh nhất)

#### Bước 1: Mở Terminal trong VS Code
- Nhấp `Control + ~` (hoặc `View > Terminal`)

#### Bước 2: SSH trực tiếp
```bash
ssh deploy@your-server.example.com
```

#### Bước 3: Nhập password
```
Password: your-ssh-password
```

✅ **Done!** Bạn đã SSH vào VPS

---

### Cách 2: Cấu hình SSH Key (Bảo mật hơn - Không cần password)

#### Bước 1: Tạo SSH Key trên macOS
```bash
ssh-keygen -t ed25519 -C "your_email@example.com"
# Hoặc nếu dùng RSA (cũ hơn):
ssh-keygen -t rsa -b 4096
```

Nhấn Enter để chấp nhận vị trí mặc định, có thể bỏ qua passphrase

#### Bước 2: Copy public key lên VPS
```bash
ssh-copy-id -i ~/.ssh/id_ed25519.pub deploy@your-server.example.com
# Nhập password: your-ssh-password
```

#### Bước 3: Đăng nhập không cần password
```bash
ssh deploy@your-server.example.com
```

---

### Cách 3: Dùng Remote - SSH Extension (Khuyên dùng)

#### Bước 1: Cài đặt extension
- Mở **Extension** trong VS Code (Cmd + Shift + X)
- Tìm: **"Remote - SSH"** (bởi Microsoft)
- Nhấp **Install**

#### Bước 2: Cấu hình SSH Host
- Nhấp **F1** (Command Palette)
- Gõ: **Remote-SSH: Open Configuration File**
- Chọn `~/.ssh/config`
- Thêm nội dung:

```
Host vps-linux
    HostName your-server.example.com
    User root
    IdentityFile ~/.ssh/id_ed25519
    Port 22
```

#### Bước 3: Kết nối
- Nhấp **F1** → **Remote-SSH: Connect to Host**
- Chọn **vps-linux**
- VS Code sẽ kết nối & mở folder trên VPS

---

### Cách 4: SSH với Password trong VS Code (Lần đầu)

Nếu chưa có SSH Key, dùng **sshpass**:

```bash
brew install sshpass
sshpass -p "your-ssh-password" ssh deploy@your-server.example.com
```

Hoặc nhập password khi được prompt

---

## 9. Sau khi SSH vào VPS

### Kiểm tra hệ thống
```bash
# Xem phiên bản Ubuntu/CentOS
cat /etc/os-release

# Tạo user mới (tuỳ chọn - bảo mật hơn cho root)
adduser app-user
usermod -aG sudo app-user

# Cập nhật hệ thống
apt update && apt upgrade -y
# hoặc
yum update -y
```

### Cài đặt Node.js / Python / Docker (tuỳ ứng dụng)
```bash
# Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | bash
apt install nodejs

# Python
apt install python3 python3-pip

# Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh
```

---

## 10. Xử lý sự cố SSH

### Lỗi: "Permission denied (password)"
```bash
# 1. Kiểm tra SSH service trên VPS
sudo systemctl status ssh

# 2. Nếu chưa bật
sudo systemctl start ssh
sudo systemctl enable ssh

# 3. Kiểm tra file cấu hình SSH
sudo nano /etc/ssh/sshd_config
# Tìm: PermitRootLogin yes
# Nếu có "no", thay thành "yes"

# 4. Restart SSH
sudo systemctl restart ssh
```

### Lỗi: "Connection timed out"
```bash
# Kiểm tra firewall trên VPS
sudo ufw allow 22/tcp
sudo ufw enable

# Hoặc nếu dùng firewalld
sudo firewall-cmd --permanent --add-service=ssh
sudo firewall-cmd --reload
```

### Lỗi: "No more authentication methods available"
```bash
# Đảm bảo password authentication được bật
sudo nano /etc/ssh/sshd_config
# Tìm: PasswordAuthentication yes (không phải no)

# Restart
sudo systemctl restart ssh
```

---

## 11. Tips - Kết nối nhanh từ VS Code

### Alias SSH
Thêm vào `~/.zshrc` hoặc `~/.bash_profile`:
```bash
alias ssh-vps="ssh deploy@your-server.example.com"
```

Sau đó reload:
```bash
source ~/.zshrc
```

Rồi dùng:
```bash
ssh-vps
```

---

## ⚡ Tóm tắt - Bước nhanh nhất

```bash
# 1. SSH từ Terminal VS Code
ssh deploy@your-server.example.com
# Nhập: your-ssh-password

# 2. Cập nhật VPS
apt update && apt upgrade -y

# 3. Cài đặt ứng dụng của bạn
# (ví dụ: Node.js, Docker, Python, etc.)

# 4. Done! Có thể code trực tiếp trên VPS
```