FROM ubuntu:24.04

ENV DEBIAN_FRONTEND=noninteractive

RUN apt update && apt install -y \
    nodejs \
    python3 \
    python3-pip \
    mariadb-server \
    mariadb-client \
    git \
    nginx





























#     build-essential \
#     clang \
#     llvm \
#     gcc \
#     python3 \
#     qemu-system-misc \
#     make \
#     git \
#     wget \
#     xz-utils \
#     pkg-config \
#     libglib2.0-dev

# # fetch riscv toolchains
# # when i compiled huffbench with gcc and -O2 and -march=rv32im_zicsr, qemu would crash. with clang it works though
# RUN mkdir -p /opt/riscv32-gcc /opt/riscv32-llvm && \
#     wget -qO- https://github.com/xpack-dev-tools/riscv-none-elf-gcc-xpack/releases/download/v14.3.0-1/xpack-riscv-none-elf-gcc-14.3.0-1-linux-x64.tar.gz | tar -xzf - -C /opt/riscv32-gcc --strip-components=1 && \
#     wget -qO- https://github.com/riscv-collab/riscv-gnu-toolchain/releases/download/2026.07.15/riscv32-elf-ubuntu-24.04-llvm.tar.xz | tar -xJf - -C /opt/riscv32-llvm --strip-components=1


# RUN mkdir -p /plugins && \
#     wget https://raw.githubusercontent.com/qemu/qemu/stable-8.2/contrib/plugins/execlog.c -O /plugins/execlog.c && \
#     wget https://raw.githubusercontent.com/qemu/qemu/stable-8.2/include/qemu/qemu-plugin.h -O /plugins/qemu-plugin.h && \
#     gcc -shared -fPIC -O3 $(pkg-config --cflags glib-2.0) /plugins/execlog.c -o /plugins/libexeclog.so -I/plugins


WORKDIR /workspace





