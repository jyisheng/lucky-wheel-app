import React, { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, ArrowLeft, RefreshCw, Trophy, Sparkles } from 'lucide-react';

const COLORS = [
  '#FF6B6B', // Red
  '#4ECDC4', // Teal
  '#FFE66D', // Yellow
  '#FF9F43', // Orange
  '#54A0FF', // Blue
  '#5F27CD', // Purple
  '#00D2D3', // Cyan
  '#FDA7DF', // Pink
];

export default function App() {
  // 页面状态: 'input' (输入选项) 或 'wheel' (转盘)
  const [view, setView] = useState('input');
  
  // 选项列表
  const [options, setOptions] = useState([
    { id: 1, text: '吃火锅' },
    { id: 2, text: '喝奶茶' },
    { id: 3, text: '去跑步' },
    { id: 4, text: '写代码' },
    { id: 5, text: '睡大觉' },
    { id: 6, text: '看电影' },
  ]);

  // 新增选项的输入框文本
  const [newOption, setNewOption] = useState('');

  // --- 转盘相关状态 ---
  const [rotation, setRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState(null);
  
  // Canvas 引用
  const canvasRef = useRef(null);

  // 添加选项
  const handleAddOption = () => {
    if (newOption.trim()) {
      setOptions([...options, { id: Date.now(), text: newOption.trim() }]);
      setNewOption('');
    }
  };

  // 删除选项
  const handleDeleteOption = (id) => {
    setOptions(options.filter(opt => opt.id !== id));
  };

  // 绘制转盘逻辑
  const drawWheel = () => {
    const canvas = canvasRef.current;
    if (!canvas || options.length === 0) return;

    const ctx = canvas.getContext('2d');
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 10;
    const arc = (2 * Math.PI) / options.length;

    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    options.forEach((opt, i) => {
      const angle = i * arc;
      
      // 1. 绘制扇形
      ctx.beginPath();
      ctx.fillStyle = COLORS[i % COLORS.length];
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, angle, angle + arc);
      ctx.lineTo(centerX, centerY);
      ctx.fill();
      ctx.stroke();

      // 2. 绘制文字
      ctx.save();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 16px Arial';
      ctx.shadowColor = 'rgba(0,0,0,0.5)';
      ctx.shadowBlur = 2;
      
      // 文字定位逻辑：移动到圆心，旋转到扇形中间，然后向外移动
      ctx.translate(centerX, centerY);
      ctx.rotate(angle + arc / 2);
      ctx.textAlign = "right"; 
      ctx.fillText(opt.text, radius - 20, 6);
      ctx.restore();
    });
  };

  // 当选项改变或切换到转盘视图时重绘
  useEffect(() => {
    if (view === 'wheel') {
      // 稍微延迟确保 DOM 已渲染
      setTimeout(drawWheel, 100);
    }
  }, [view, options]);

  // 开始旋转
  const spinWheel = () => {
    if (isSpinning || options.length < 2) return;

    setIsSpinning(true);
    setWinner(null);

    // 随机旋转圈数 (至少 5 圈，即 1800 度) + 随机角度
    // 为了更逼真，我们加上一个随机偏移
    const randomSpin = Math.floor(Math.random() * 360) + 1800; 
    const newRotation = rotation + randomSpin;

    setRotation(newRotation);

    // 动画持续时间必须与 CSS transition 一致 (3秒)
    setTimeout(() => {
      setIsSpinning(false);
      calculateWinner(newRotation);
    }, 3000);
  };

  // 计算中奖结果
  const calculateWinner = (finalRotation) => {
    const numOptions = options.length;
    const arcSize = 360 / numOptions;
    
    // 计算最终停留的角度 (取余数)
    // 注意：CSS旋转是顺时针，而Canvas 0度通常在3点钟方向。
    // 为了简化，我们通过“指针在最右侧”的逻辑来计算，或者最简单的方法：
    // 指针固定在右侧 (0度位置)，盘子逆时针转动逻辑等价于盘子不动指针顺时针转。
    // 实际 CSS 是盘子顺时针转。
    // 归一化角度
    const normalizedRotation = finalRotation % 360;
    
    // 指针我们设定在 Canvas 的 0度位置 (右侧)，也就是 Canvas 绘制逻辑的起点。
    // 如果盘子转了 R 度，那么原本在 0 度的扇形现在到了 R 度。
    // 指针指着的扇形索引应该是：(360 - (R % 360)) / 每个扇形角度
    const winningIndex = Math.floor((360 - normalizedRotation) / arcSize) % numOptions;
    
    setWinner(options[winningIndex]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-4 font-sans text-white flex justify-center items-center">
      <div className="w-full max-w-md bg-white/10 backdrop-blur-lg rounded-3xl shadow-2xl border border-white/20 overflow-hidden relative">
        
        {/* 顶部标题栏 */}
        <div className="p-6 text-center border-b border-white/10">
          <h1 className="text-2xl font-bold flex items-center justify-center gap-2">
            <Sparkles className="w-6 h-6 text-yellow-300" />
            幸运大转盘
          </h1>
        </div>

        {/* 视图 1: 选项输入 */}
        {view === 'input' && (
          <div className="p-6 space-y-4 animate-in fade-in slide-in-from-right-8 duration-300">
            <div className="flex gap-2">
              <input 
                type="text" 
                value={newOption}
                onChange={(e) => setNewOption(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddOption()}
                placeholder="输入选项 (如: 吃火锅)"
                className="flex-1 px-4 py-3 rounded-xl bg-white/20 border border-white/30 placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-yellow-400 transition"
              />
              <button 
                onClick={handleAddOption}
                className="p-3 bg-yellow-400 hover:bg-yellow-500 text-indigo-900 rounded-xl font-bold transition shadow-lg"
              >
                <Plus />
              </button>
            </div>

            <div className="max-h-[400px] overflow-y-auto space-y-2 custom-scrollbar">
              {options.length === 0 && (
                <div className="text-center text-white/50 py-8">
                  还没有选项，快添加几个吧！
                </div>
              )}
              {options.map((opt) => (
                <div key={opt.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/10 group">
                  <span className="font-medium">{opt.text}</span>
                  <button 
                    onClick={() => handleDeleteOption(opt.id)}
                    className="p-2 text-white/40 hover:text-red-400 transition"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>

            <button 
              onClick={() => setView('wheel')}
              disabled={options.length < 2}
              className={`w-full py-4 rounded-xl font-bold text-lg shadow-xl transition transform active:scale-95
                ${options.length < 2 
                  ? 'bg-gray-500/50 cursor-not-allowed text-white/50' 
                  : 'bg-gradient-to-r from-yellow-400 to-orange-500 text-indigo-900 hover:from-yellow-300 hover:to-orange-400'
                }`}
            >
              去转盘 ({options.length} 个选项)
            </button>
          </div>
        )}

        {/* 视图 2: 转盘抽奖 */}
        {view === 'wheel' && (
          <div className="p-6 flex flex-col items-center animate-in fade-in slide-in-from-right-8 duration-300">
            <div className="relative mb-8 mt-4">
              {/* 指针 - 放在右侧 */}
              <div className="absolute top-1/2 -right-4 w-0 h-0 border-t-[12px] border-t-transparent border-b-[12px] border-b-transparent border-r-[24px] border-r-red-500 transform -translate-y-1/2 rotate-180 z-20 drop-shadow-lg"></div>

              {/* 转盘容器 */}
              <div 
                className="rounded-full border-[8px] border-white/30 shadow-2xl overflow-hidden relative"
                style={{
                  transform: `rotate(${rotation}deg)`,
                  transition: isSpinning ? 'transform 3s cubic-bezier(0.1, 0, 0.2, 1)' : 'none'
                }}
              >
                <canvas 
                  ref={canvasRef} 
                  width={300} 
                  height={300} 
                  className="block"
                />
              </div>
            </div>

            <button 
              onClick={spinWheel}
              disabled={isSpinning}
              className="w-full max-w-[200px] py-4 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full font-bold text-xl shadow-lg border border-white/20 hover:scale-105 active:scale-95 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSpinning ? <RefreshCw className="animate-spin" /> : '开始旋转!'}
            </button>

            <button 
              onClick={() => setView('input')}
              disabled={isSpinning}
              className="mt-6 text-white/60 hover:text-white flex items-center gap-2 text-sm transition"
            >
              <ArrowLeft size={16} /> 返回编辑选项
            </button>
          </div>
        )}

        {/* 中奖弹窗 */}
        {winner && !isSpinning && view === 'wheel' && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
            <div className="bg-white text-gray-900 p-8 rounded-3xl shadow-2xl text-center max-w-xs w-full transform scale-100 animate-in zoom-in-95 duration-200">
              <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4 text-yellow-500">
                <Trophy size={32} />
              </div>
              <h2 className="text-lg text-gray-500 font-medium mb-1">结果是...</h2>
              <p className="text-3xl font-black text-indigo-600 mb-6">{winner.text}</p>
              <button 
                onClick={() => setWinner(null)}
                className="w-full py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition"
              >
                太棒了!
              </button>
            </div>
          </div>
        )}

      </div>
      
      <div className="absolute bottom-4 text-white/30 text-xs">
        © 2025 自制转盘作业 姜从周
      </div>
    </div>
  );
}