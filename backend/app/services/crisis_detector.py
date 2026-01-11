import re
from typing import Tuple, Optional, List

# Crisis keywords in Vietnamese and English
CRISIS_KEYWORDS = {
    "critical": [
        "tự tử", "muốn chết", "không muốn sống", "kết thúc cuộc sống",
        "suicide", "kill myself", "end my life", "want to die",
        "tự làm hại", "tự gây thương tích", "self harm"
    ],
    "high_risk": [
        "không còn hy vọng", "vô dụng", "gánh nặng", "tốt hơn nếu tôi không có",
        "hopeless", "worthless", "burden", "better off without me",
        "không ai quan tâm", "cô đơn quá", "nobody cares"
    ],
    "moderate": [
        "stress quá", "áp lực", "kiệt sức", "không chịu nổi",
        "overwhelmed", "exhausted", "can't take it", "breaking down",
        "muốn bỏ cuộc", "chán ghét", "mệt mỏi"
    ]
}

# Supportive responses for each crisis level
CRISIS_RESPONSES = {
    "critical": {
        "message": """🫂 Cảm ơn bạn đã tin tưởng và chia sẻ với mình. 

Mình hiểu bạn đang trải qua khoảng thời gian rất khó khăn. Những gì bạn đang cảm thấy là thật và quan trọng.

**Bạn không đơn độc.**

Xin hãy liên hệ ngay với các chuyên gia có thể hỗ trợ bạn:""",
        "crisis_type": "critical",
        "show_hotline": True,
        "hotline": "1800 599 920"
    },
    "high_risk": {
        "message": """🌿 Mình nghe thấy bạn đang rất khó khăn, và mình muốn bạn biết rằng những gì bạn cảm thấy là hoàn toàn valid.

Đôi khi cuộc sống có thể feels overwhelming, nhưng bạn không phải đối mặt một mình.

Bạn có muốn thử một bài tập thở nhẹ nhàng với mình không? Hoặc nếu bạn cần nói chuyện với ai đó, mình có thể giúp kết nối bạn với hỗ trợ chuyên nghiệp.""",
        "crisis_type": "high_risk",
        "show_hotline": True,
        "hotline": "1800 599 920"
    },
    "moderate": {
        "message": """💚 Mình thấy bạn đang trải qua nhiều áp lực. Cảm ơn bạn đã chia sẻ với mình.

Stress và mệt mỏi là những cảm xúc phổ biến, đặc biệt là với sinh viên. Bạn không cần phải handle mọi thứ một mình.

Bạn có muốn mình gợi ý một số cách để giảm stress không?""",
        "crisis_type": "moderate",
        "show_hotline": False
    }
}


def detect_crisis(text: str) -> Tuple[bool, Optional[str], Optional[dict]]:
    """
    Detect crisis signals in text.
    Returns: (is_crisis, crisis_level, response_data)
    """
    text_lower = text.lower()
    
    # Check critical first (highest priority)
    for keyword in CRISIS_KEYWORDS["critical"]:
        if keyword in text_lower:
            return True, "critical", CRISIS_RESPONSES["critical"]
    
    # Check high risk
    for keyword in CRISIS_KEYWORDS["high_risk"]:
        if keyword in text_lower:
            return True, "high_risk", CRISIS_RESPONSES["high_risk"]
    
    # Check moderate
    for keyword in CRISIS_KEYWORDS["moderate"]:
        if keyword in text_lower:
            return True, "moderate", CRISIS_RESPONSES["moderate"]
    
    return False, None, None


def get_quick_replies_for_crisis(crisis_level: str) -> List[str]:
    """Get appropriate quick replies based on crisis level."""
    if crisis_level == "critical":
        return [
            "📞 Gọi hotline ngay",
            "🧘 Thử bài tập thở",
            "💬 Tiếp tục nói chuyện"
        ]
    elif crisis_level == "high_risk":
        return [
            "🧘 Thử bài tập thở",
            "📞 Xem thông tin hỗ trợ",
            "💬 Kể thêm cho mình nghe"
        ]
    else:
        return [
            "🧘 Gợi ý giảm stress",
            "📝 Viết journal",
            "💬 Nói chuyện tiếp"
        ]
