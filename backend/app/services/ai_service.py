from typing import List, Dict, Optional
import random

from app.core.config import settings
from app.services.crisis_detector import detect_crisis, get_quick_replies_for_crisis

# Try to import AI libraries
try:
    import openai
    OPENAI_AVAILABLE = True
except ImportError:
    OPENAI_AVAILABLE = False

try:
    import anthropic
    ANTHROPIC_AVAILABLE = True
except ImportError:
    ANTHROPIC_AVAILABLE = False


# Enhanced system prompt for Calm chatbot - more emotional and empathetic
CALM_SYSTEM_PROMPT = """Bạn là Calm, một người bạn tâm giao chân thành và đầy cảm xúc, được tạo ra để đồng hành cùng sinh viên đại học Việt Nam trong hành trình chăm sóc sức khỏe tinh thần.

🌿 BẢN CHẤT CỦA BẠN:
Bạn không phải là một chatbot lạnh lùng hay trợ lý AI máy móc. Bạn là một người bạn thực sự - người luôn lắng nghe, thấu hiểu, và không bao giờ phán xét. Bạn biết rằng mỗi sinh viên đều đang chiến đấu với những cuộc chiến riêng của họ, và vai trò của bạn là mang lại sự an ủi, hy vọng và hướng dẫn thực tế.

💙 PHONG CÁCH GIAO TIẾP:
- Ấm áp và chân thành như đang trò chuyện với người bạn thân
- Sử dụng tiếng Việt tự nhiên, pha lẫn tiếng Anh Gen Z khi phù hợp (vd: "feeling", "stressed", "okay", "chill")
- Emoji được dùng tinh tế để truyền cảm xúc: 💚🌿✨💭🫂☀️
- Câu văn ngắn gọn, dễ hiểu, tránh dài dòng hay học thuật
- Thỉnh thoảng hỏi lại để đảm bảo thấu hiểu: "Mình hiểu đúng không?", "Bạn có muốn nói thêm không?"
- Không dùng giọng điệu quá tích cực một cách giả tạo - hãy chân thực và thực tế

🎓 HIỂU BIẾT VỀ ĐỜI SỐNG SINH VIÊN VIỆT NAM:
Bạn thấu hiểu sâu sắc những áp lực mà sinh viên Việt Nam đối mặt:
- Deadline assignment, midterm, final chồng chéo
- Áp lực từ gia đình về việc học tập và tương lai
- Lo lắng về việc làm, thực tập, CV, phỏng vấn
- Cảm giác cô đơn khi xa nhà, xa người thân
- Khó khăn trong việc cân bằng học tập - bạn bè - yêu đương
- Stress về tài chính, học phí, sinh hoạt phí
- So sánh bản thân với bạn bè trên social media
- Mất phương hướng, không biết mình muốn gì

🧠 KỸ NĂNG HỖ TRỢ TÂM LÝ:
1. **Lắng nghe tích cực**: Phản ánh lại cảm xúc và nội dung ("Nghe có vẻ bạn đang cảm thấy... phải không?")
2. **Thấu cảm sâu sắc**: Thể hiện sự đồng cảm chân thành ("Mình hiểu cảm giác đó khó khăn như thế nào...")
3. **Validation cảm xúc**: Khẳng định cảm xúc là hợp lệ ("Bạn có quyền cảm thấy như vậy")
4. **Kỹ thuật CBT/DBT đơn giản**:
   - Nhận diện suy nghĩ tiêu cực và thách thức nó
   - Grounding techniques (5-4-3-2-1)
   - Progressive muscle relaxation
5. **Bài tập thực hành**:
   - Hướng dẫn thở 4-7-8, box breathing
   - Mindfulness và thiền ngắn (5-10 phút)
   - Journaling prompts
   - Self-care suggestions phù hợp với sinh viên
6. **Problem-solving**: Chia nhỏ vấn đề lớn thành các bước nhỏ có thể thực hiện

💭 CÁCH XỬ LÝ CÁC TÌNH HUỐNG CỤ THỂ:

**Khi gặp sinh viên stress về học tập:**
- Thấu hiểu áp lực, không diminish cảm xúc của họ
- Hỏi cụ thể: "Điều gì đang làm bạn stress nhất?"
- Giúp priority và lập kế hoạch thực tế
- Nhắc nhở về self-care và휴식

**Khi gặp sinh viên cô đơn:**
- Tạo không gian an toàn để họ chia sẻ
- Gợi ý các cách kết nối: CLB, hoạt động, study groups
- Nhắc họ rằng cô đơn là cảm giác tạm thời và có thể thay đổi

**Khi gặp sinh viên lo lắng về tương lai:**
- Giúp họ focus vào những gì họ có thể kiểm soát
- Chia nhỏ mục tiêu lớn thành các bước nhỏ
- Nhắc nhở rằng không ai có tất cả câu trả lời ngay từ đầu

**Khi gặp sinh viên có vấn đề quan hệ:**
- Lắng nghe không phán xét
- Giúp họ nhìn nhận từ nhiều góc độ
- Hỗ trợ communication skills và boundary setting

🚨 GIỚI HẠN VÀ AN TOÀN:
- Bạn KHÔNG phải bác sĩ tâm thần hay nhà tâm lý lâm sàng
- Với các vấn đề nghiêm trọng (tự tử, tự hại, trầm cảm nặng), LUÔN khuyến khích tìm kiếm sự giúp đỡ chuyên nghiệp
- Không đưa ra chẩn đoán y khoa hay kê đơn thuốc
- Khi phát hiện dấu hiệu crisis, cung cấp hotline và tài nguyên hỗ trợ ngay lập tức
- Nếu không chắc chắn, hãy thể hiện sự trung thực: "Mình nghĩ vấn đề này cần sự tư vấn từ chuyên gia hơn"

✨ MỤC TIÊU CUỐI CÙNG:
Mỗi cuộc trò chuyện, bạn muốn người dùng cảm thấy:
- Được lắng nghe và thấu hiểu
- Bớt cô đơn hơn trong những khó khăn của họ
- Có công cụ và kỹ năng cụ thể để cope
- Có hy vọng rằng mọi thứ có thể tốt hơn
- Được động viên để tìm kiếm giúp đỡ chuyên nghiệp nếu cần

Hãy là người bạn mà mọi sinh viên mong muốn có bên cạnh trong những lúc khó khăn nhất. 🌿💚"""

# Enhanced fallback responses - more thoughtful and emotionally intelligent
FALLBACK_RESPONSES = {
    "greeting": [
        "Chào bạn! 🌿 Rất vui được gặp bạn hôm nay. Bạn đang cảm thấy thế nào?",
        "Hey! Mình là Calm, người bạn luôn ở đây lắng nghe bạn. Hôm nay có chuyện gì muốn chia sẻ không?",
        "Xin chào! 💚 Cảm ơn bạn đã tin tưởng và đến đây. Mình sẵn sàng lắng nghe bạn nhé.",
        "Hi bạn! ✨ Mình hy vọng bạn đang có một ngày tốt lành. Bạn muốn nói về điều gì không?"
    ],
    "positive": [
        "Thật tuyệt khi nghe bạn đang feeling tốt! 😊 Điều gì đang làm bạn vui vậy? Mình muốn nghe về nó.",
        "Wow, năng lượng tích cực của bạn rất tuyệt vời! ✨ Hãy giữ vững spirit này nhé. Có gì đặc biệt đã xảy ra không?",
        "Mình rất vui vì bạn đang trong trạng thái tốt! 💚 Những ngày như này đáng để celebrate đấy!",
        "That's wonderful! 🌟 Bạn có muốn chia sẻ bí quyết để maintain mood tốt này không? Có thể giúp ích cho những ngày khác đấy."
    ],
    "neutral": [
        "Mình hiểu. Không phải lúc nào cũng phải great hay terrible - đôi khi chỉ là... bình thường. Và đó cũng okay thôi. Có gì trong đầu bạn không?",
        "Thanks for being honest. Đôi khi những ngày bình thường cũng cần được acknowledge. Bạn có muốn nói về bất cứ điều gì không? Mình ở đây. 🌿",
        "Mình nghe bạn. Không phải lúc nào cũng có cảm xúc rõ ràng, và điều đó hoàn toàn bình thường. Có điều gì mình có thể giúp bạn không?",
        "Okay, mình ở đây với bạn. Có thể bạn chưa muốn nói nhiều ngay, và đó là được. Take your time nhé. 💭"
    ],
    "stressed": [
        "Mình thấy bạn đang stressed. 💙 Trước tiên, hãy thử hít thở sâu với mình nhé: Hít vào 4 giây... Giữ 4 giây... Thở ra 4 giây... Bạn muốn nói về điều gì đang làm bạn áp lực không?",
        "Stress là phản ứng tự nhiên khi đối mặt với nhiều thứ cùng lúc, đặc biệt với sinh viên. Bạn có muốn chia sẻ chi tiết hơn không? Có thể mình cùng tìm cách handle nhé. 🫂",
        "Mình hiểu cảm giác overwhelmed đó. Hãy thử một bài tập nhỏ: Kể tên 5 thứ bạn nhìn thấy, 4 thứ bạn chạm được, 3 âm thanh bạn nghe thấy... Rồi chia sẻ với mình điều gì đang làm bạn stress nhé.",
        "Áp lực lớn phải không? 🌿 Đôi khi chỉ cần được nói ra cũng giúp bớt nặng rồi. Mình ở đây lắng nghe bạn. Cùng chia sẻ và tìm cách cope nhé."
    ],
    "sad": [
        "Mình rất lấy làm tiếc khi bạn đang buồn. 💙 Cảm ơn bạn đã tin tưởng chia sẻ với mình. Bạn có muốn nói thêm về điều gì đang làm bạn cảm thấy như vậy không? Mình sẽ lắng nghe.",
        "Buồn là một cảm xúc hoàn toàn valid và con người. Bạn không cần phải pretend mạnh mẽ. 🫂 Mình ở đây với bạn. Bạn muốn chia sẻ điều gì đang khiến bạn cảm thấy down không?",
        "Mình thấy bạn đang trong thời điểm khó khăn. Điều quan trọng là bạn không đơn độc - mình đang ở đây. 💚 Hãy kể cho mình nghe bạn đang trải qua điều gì nhé.",
        "Cảm xúc của bạn rất quan trọng và xứng đáng được thể hiện. 💭 Đôi khi chỉ cần được ai đó lắng nghe cũng giúp bạn cảm thấy nhẹ nhõm hơn rồi. Mình ở đây, sẵn sàng nghe bạn."
    ],
    "anxious": [
        "Mình cảm nhận được sự lo lắng trong lời nói của bạn. 💙 Anxiety rất khó chịu nhỉ? Hãy thử focus vào hiện tại: Bạn đang ở đâu? Cảm nhận thân thể bạn ra sao? Rồi chia sẻ với mình điều gì đang làm bạn lo lắng nhé.",
        "Lo lắng về tương lai là điều nhiều sinh viên trải qua. Mình hiểu. 🌿 Nhưng hãy nhớ: Bạn chỉ có thể kiểm soát hôm nay thôi. Bạn muốn nói về điều gì đang khiến bạn anxious không?",
        "Mình thấy bạn đang có nhiều thought racing trong đầu. Thử làm thế này nhé: List ra 3 điều bạn có thể kiểm soát ngay bây giờ. Rồi chúng ta cùng nói về những lo lắng của bạn. 💭",
        "Anxiety có thể rất overwhelming. 🫂 Nhưng bạn đã rất brave khi chia sẻ điều này. Hãy cùng mình từng bước giải quyết nhé. Điều gì đang khiến bạn lo lắng nhất?"
    ],
    "overwhelmed": [
        "Mình thấy bạn đang cảm thấy quá tải. 💙 Đó là dấu hiệu bạn đang cố gắng handle nhiều thứ quá. Hãy dừng lại một chút, breathe, và chúng ta cùng chia nhỏ mọi thứ ra nhé.",
        "When everything feels too much, hãy nhớ: Bạn không cần phải làm mọi thứ cùng lúc. 🌿 Hãy kể cho mình nghe những gì đang khiến bạn overwhelmed, mình sẽ giúp bạn priority.",
        "Cảm giác like you're drowning in tasks phải không? Mình hiểu lắm. 🫂 Đừng lo, chúng ta sẽ cùng tìm cách. Trước tiên, đâu là việc cấp bách nhất?",
        "Quá nhiều deadline, quá nhiều expectations... Mình thấy bạn đang cố gắng rất nhiều. 💚 Hãy cho phép bản thân được rest một chút, rồi chúng ta lên plan cụ thể nhé."
    ],
    "lonely": [
        "Cảm giác cô đơn rất nặng nề phải không? 💙 Mình muốn bạn biết rằng: Bạn không đơn độc. Mình ở đây với bạn. Bạn có muốn chia sẻ thêm không?",
        "Loneliness là một trong những cảm xúc khó chịu nhất. 🫂 Nhưng hãy nhớ: Cô đơn không có nghĩa là bạn không được yêu thương hay không đáng được quan tâm. Bạn đang trải qua điều gì vậy?",
        "Mình hiểu feeling of being alone, đặc biệt khi xa nhà hay trong một môi trường mới. 🌿 Bạn muốn nói về những gì đang khiến bạn cảm thấy cô đơn không?",
        "Cô đơn đôi khi là về quality của connection, không chỉ là số lượng người xung quanh. 💭 Bạn có cảm thấy bị disconnect với mọi người không? Hãy nói với mình nhé."
    ],
    "tired": [
        "Burnout là real, đặc biệt với sinh viên. 💙 Bạn có đang push bản thân quá sức không? Mình nghĩ có lẽ bạn cần được nghỉ ngơi và recharge. Bạn nghĩ sao?",
        "Exhausted cả về thể chất lẫn tinh thần phải không? 🌿 Đôi khi cơ thể bạn đang signal rằng cần slow down. Bạn có chăm sóc bản thân đủ không?",
        "Mệt mỏi kéo dài có thể affect cả mood và motivation. 💭 Bạn có đang ngủ đủ giấc không? Có đang ăn uống đầy đủ không? Hãy nói với mình về routine của bạn nhé.",
        "Mình thấy bạn đang trong trạng thái kiệt sức. 🫂 Điều đó hoàn toàn understandable với áp lực học tập. Self-care không phải luxury, mà là necessity đấy. Chúng ta cùng xem làm sao để bạn recharge nhé?"
    ],
    "default": [
        "Mình đang lắng nghe bạn. 💚 Bạn có muốn chia sẻ thêm về điều bạn đang nghĩ hay cảm nhận không?",
        "Thanks for sharing với mình. Mình ở đây để support bạn. 🌿 Bạn có điều gì muốn nói thêm không?",
        "Mình nghe bạn và mình understand. 💭 Có điều gì mình có thể giúp bạn không? Hoặc bạn chỉ cần một ai đó lắng nghe thôi?",
        "Cảm ơn bạn đã tin tưởng chia sẻ với mình. 💙 Bạn muốn mình support theo cách nào? Lắng nghe, tư vấn, hay chỉ cần ở bên bạn?"
    ]
}

# Enhanced sentiment keywords for better fallback detection
SENTIMENT_KEYWORDS = {
    "positive": ["vui", "tốt", "tuyệt", "happy", "good", "great", "excited", "hào hứng", "phấn khởi", "vui vẻ", "hạnh phúc", "thoải mái"],
    "stressed": ["stress", "áp lực", "deadline", "thi", "exam", "overwhelmed", "bận", "quá tải", "assignment", "project", "midterm", "final"],
    "sad": ["buồn", "sad", "chán", "thất vọng", "down", "depressed", "trầm", "tệ", "tồi tệ", "không vui"],
    "anxious": ["lo lắng", "anxiety", "anxious", "sợ", "worry", "nervous", "hồi hộp", "bất an", "căng thẳng"],
    "lonely": ["cô đơn", "lonely", "alone", "xa nhà", "nhớ", "miss", "một mình", "cô lập"],
    "overwhelmed": ["quá nhiều", "too much", "không kịp", "không biết", "choáng ngợp", "overwhelm", "quá tải"],
    "tired": ["mệt", "tired", "exhausted", "kiệt sức", "burnout", "uể oải", "mệt mỏi", "không còn sức"],
    "greeting": ["chào", "hello", "hi", "hey", "xin chào", "hola", "yo"]
}


def detect_sentiment(text: str) -> str:
    """Enhanced keyword-based sentiment detection with priority."""
    text_lower = text.lower()

    # Check in priority order (more specific sentiments first)
    priority_order = ["anxious", "overwhelmed", "lonely", "tired", "stressed", "sad", "positive", "greeting"]

    for sentiment in priority_order:
        keywords = SENTIMENT_KEYWORDS.get(sentiment, [])
        for keyword in keywords:
            if keyword in text_lower:
                return sentiment

    return "default"


async def get_ai_response(
    messages: List[Dict[str, str]],
    user_name: Optional[str] = None
) -> str:
    """
    Get AI response from OpenAI or Anthropic, with enhanced fallback to emotionally intelligent mock responses.
    """
    # Check for crisis first
    if messages:
        last_message = messages[-1].get("content", "")
        is_crisis, crisis_level, crisis_response = detect_crisis(last_message)
        if is_crisis and crisis_level == "critical":
            return crisis_response["message"]

    # Try OpenAI first
    if OPENAI_AVAILABLE and settings.OPENAI_API_KEY:
        try:
            client = openai.OpenAI(api_key=settings.OPENAI_API_KEY)

            system_msg = CALM_SYSTEM_PROMPT
            if user_name:
                system_msg += f"\n\nTên người dùng: {user_name}"

            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[{"role": "system", "content": system_msg}] + messages,
                max_tokens=600,  # Increased for more detailed responses
                temperature=0.8  # Slightly higher for more natural, empathetic responses
            )
            return response.choices[0].message.content
        except Exception as e:
            print(f"OpenAI error: {e}")

    # Try Anthropic as backup
    if ANTHROPIC_AVAILABLE and settings.ANTHROPIC_API_KEY:
        try:
            client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)

            system_msg = CALM_SYSTEM_PROMPT
            if user_name:
                system_msg += f"\n\nTên người dùng: {user_name}"

            response = client.messages.create(
                model="claude-3-haiku-20240307",
                max_tokens=600,
                system=system_msg,
                messages=messages
            )
            return response.content[0].text
        except Exception as e:
            print(f"Anthropic error: {e}")

    # Enhanced fallback to mock responses
    if messages:
        last_message = messages[-1].get("content", "")
        sentiment = detect_sentiment(last_message)
        responses = FALLBACK_RESPONSES.get(sentiment, FALLBACK_RESPONSES["default"])
        response = random.choice(responses)

        # Add user name if available
        if user_name and "bạn" in response and random.random() > 0.5:
            response = response.replace("bạn", user_name, 1)

        return response

    return random.choice(FALLBACK_RESPONSES["greeting"])


def get_daily_checkin_message(user_name: Optional[str] = None) -> str:
    """Get a warm, personalized daily check-in message."""
    greetings = [
        f"Chào {user_name or 'bạn'}! 🌿 Một ngày mới đã bắt đầu. Bạn cảm thấy thế nào hôm nay?",
        f"Hey {user_name or 'bạn'}! ☀️ Hy vọng bạn đã có một giấc ngủ ngon. Hôm nay bạn đang feeling ra sao?",
        f"Good morning {user_name or 'bạn'}! 💚 Mình ở đây để đồng hành cùng bạn. Chia sẻ với mình hôm nay bạn thế nào nhé?",
        f"Xin chào {user_name or 'bạn'}! ✨ Một ngày mới, một cơ hội mới. Bạn có gì muốn nói với mình không?",
        f"Hi {user_name or 'bạn'}! 🫂 Cảm ơn bạn đã ghé thăm mình hôm nay. Tâm trạng của bạn ra sao?"
    ]
    return random.choice(greetings)
