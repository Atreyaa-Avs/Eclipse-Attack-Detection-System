from scapy.all import sniff, IP, TCP, UDP
from typing import List, Callable
import asyncio
import queue

class PacketSniffer:
    def __init__(self):
        self.packets: List[dict] = []
        self.running = False

    def packet_handler(self, packet):
        """Process captured packet"""
        if IP in packet:
            pkt_data = {
                "src_ip": packet[IP].src,
                "dst_ip": packet[IP].dst,
                "timestamp": float(packet.time),
                "protocol": "TCP" if TCP in packet else "UDP" if UDP in packet else "OTHER"
            }
            self.packets.append(pkt_data)

    def start_sniffing(self, interface="eth0", count=100):
        """Start capturing packets"""
        self.running = True
        self.packets.clear()
        sniff(
            iface=interface,
            prn=self.packet_handler,
            count=count,
            store=False
        )
        self.running = False

    def get_packets(self) -> List[dict]:
        return self.packets

    def clear_packets(self):
        self.packets.clear()

sniffer = PacketSniffer()
