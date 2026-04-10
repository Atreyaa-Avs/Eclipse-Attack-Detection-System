from typing import Dict, List

def extract_features(packet: dict) -> dict:
    """Extract features from raw packet data"""
    src_ip = packet.get("src_ip", "unknown")
    dst_ip = packet.get("dst_ip", "unknown")
    
    subnet = ".".join(src_ip.split(".")[:3]) + ".0/24"
    
    return {
        "src_ip": src_ip,
        "dst_ip": dst_ip,
        "subnet": subnet,
        "timestamp": packet.get("timestamp", 0),
        "protocol": packet.get("protocol", "UNKNOWN")
    }

def group_by_subnet(features_list: List[dict]) -> Dict[str, List[dict]]:
    """Group features by subnet"""
    groups = {}
    for feat in features_list:
        subnet = feat["subnet"]
        if subnet not in groups:
            groups[subnet] = []
        groups[subnet].append(feat)
    return groups
