class ElectromagnetExperiment {
    constructor() {
        this.current = 1.0;
        this.coilTurns = 50;
        this.hasCore = true;
        this.experimentData = [];
        this.currentStep = 1;
        this.chart = null;
        this.init();
    }

    init() {
        this.bindEvents();
        this.setupDragAndDrop();
        this.initChart();
        this.updateMagneticStrength();
    }

    bindEvents() {
        // 电流控制
        document.getElementById('current-control').addEventListener('input', (e) => {
            this.current = parseFloat(e.target.value);
            document.getElementById('current-value').textContent = this.current.toFixed(1);
            document.getElementById('current-input').value = this.current;
            this.updateMagneticStrength();
        });

        document.getElementById('current-input').addEventListener('input', (e) => {
            this.current = parseFloat(e.target.value) || 0;
            this.current = Math.max(0, Math.min(2, this.current));
            document.getElementById('current-value').textContent = this.current.toFixed(1);
            document.getElementById('current-control').value = this.current;
            this.updateMagneticStrength();
        });

        // 线圈匝数控制
        document.getElementById('coil-control').addEventListener('input', (e) => {
            this.coilTurns = parseInt(e.target.value);
            document.getElementById('coil-value').textContent = this.coilTurns;
            document.getElementById('coil-input').value = this.coilTurns;
            this.updateMagneticStrength();
        });

        document.getElementById('coil-input').addEventListener('input', (e) => {
            this.coilTurns = parseInt(e.target.value) || 10;
            this.coilTurns = Math.max(10, Math.min(100, this.coilTurns));
            document.getElementById('coil-value').textContent = this.coilTurns;
            document.getElementById('coil-control').value = this.coilTurns;
            this.updateMagneticStrength();
        });

        // 铁芯控制
        document.getElementById('core-toggle').addEventListener('change', (e) => {
            this.hasCore = e.target.checked;
            document.getElementById('core-status').textContent = this.hasCore ? '有铁芯' : '无铁芯';
            this.updateMagneticStrength();
        });

        // 开始实验按钮
        document.getElementById('start-experiment').addEventListener('click', () => {
            this.runExperiment();
        });

        // 数据控制按钮
        document.getElementById('save-data').addEventListener('click', () => {
            this.saveData();
        });

        document.getElementById('clear-data').addEventListener('click', () => {
            this.clearData();
        });

        document.getElementById('compare-data').addEventListener('click', () => {
            this.compareData();
        });

        // 原理模态框
        document.getElementById('show-principle-detail').addEventListener('click', () => {
            this.showPrincipleModal();
        });

        document.getElementById('close-principle-modal').addEventListener('click', () => {
            this.hidePrincipleModal();
        });

        document.getElementById('close-error-modal').addEventListener('click', () => {
            this.hideErrorModal();
        });
    }

    setupDragAndDrop() {
        const components = document.querySelectorAll('.component');
        const circuitBoard = document.getElementById('circuit-board');

        components.forEach(component => {
            component.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', component.dataset.type);
            });
        });

        circuitBoard.addEventListener('dragover', (e) => {
            e.preventDefault();
        });

        circuitBoard.addEventListener('drop', (e) => {
            e.preventDefault();
            const componentType = e.dataTransfer.getData('text/plain');
            this.addComponentToBoard(componentType, e.offsetX, e.offsetY);
        });
    }

    addComponentToBoard(type, x, y) {
        const boardContent = document.querySelector('.board-content');
        const component = document.createElement('div');
        component.className = 'board-component';
        component.dataset.type = type;
        component.style.position = 'absolute';
        component.style.left = `${x - 50}px`;
        component.style.top = `${y - 50}px`;
        
        let icon = '';
        let label = '';
        
        switch(type) {
            case 'battery':
                icon = '🔋';
                label = '电源';
                break;
            case 'switch':
                icon = '⚡';
                label = '开关';
                break;
            case 'resistor':
                icon = '📏';
                label = '滑动变阻器';
                break;
            case 'electromagnet':
                icon = '🧲';
                label = '电磁铁';
                break;
            case 'wire':
                icon = '🔌';
                label = '导线';
                break;
        }
        
        component.innerHTML = `
            <div class="component-icon">${icon}</div>
            <span>${label}</span>
        `;
        
        boardContent.appendChild(component);
        this.checkCircuit();
    }

    checkCircuit() {
        const components = document.querySelectorAll('.board-component');
        const types = Array.from(components).map(c => c.dataset.type);
        
        if (types.includes('battery') && types.includes('switch') && types.includes('electromagnet')) {
            this.showNotification('电路连接成功！', 'success');
        }
    }

    updateMagneticStrength() {
        const strength = this.calculateMagneticStrength();
        const meterFill = document.getElementById('meter-fill');
        const strengthValue = document.getElementById('strength-value');
        const nailsContainer = document.getElementById('nails-container');
        
        meterFill.style.width = `${strength * 100}%`;
        strengthValue.textContent = Math.round(strength * 100);
        
        // 生成铁钉
        nailsContainer.innerHTML = '';
        const nailCount = Math.round(strength * 10);
        for (let i = 0; i < nailCount; i++) {
            const nail = document.createElement('div');
            nail.className = 'nail';
            nail.style.animationDelay = `${i * 0.1}s`;
            nailsContainer.appendChild(nail);
        }
    }

    calculateMagneticStrength() {
        let strength = (this.current / 2) * (this.coilTurns / 100);
        if (this.hasCore) {
            strength *= 1.5;
        }
        return Math.min(1, strength);
    }

    runExperiment() {
        const strength = this.calculateMagneticStrength();
        const nailCount = Math.round(strength * 10);
        
        const experiment = {
            id: this.experimentData.length + 1,
            current: this.current,
            coilTurns: this.coilTurns,
            hasCore: this.hasCore,
            strength: Math.round(strength * 100),
            nailCount: nailCount,
            timestamp: new Date().toISOString()
        };
        
        this.experimentData.push(experiment);
        this.updateDataTable();
        this.updateChart();
        this.showNotification('实验数据已记录！', 'success');
        
        this.checkTaskProgress();
    }

    updateDataTable() {
        const dataBody = document.getElementById('data-body');
        dataBody.innerHTML = '';
        
        this.experimentData.forEach(experiment => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${experiment.id}</td>
                <td>${experiment.current.toFixed(1)}</td>
                <td>${experiment.coilTurns}</td>
                <td>${experiment.hasCore ? '有' : '无'}</td>
                <td>${experiment.strength}</td>
                <td>${experiment.nailCount}</td>
            `;
            dataBody.appendChild(row);
        });
    }

    initChart() {
        const ctx = document.getElementById('data-chart').getContext('2d');
        this.chart = new Chart(ctx, {
            type: 'scatter',
            data: {
                datasets: [{
                    label: '电流与磁性强度关系',
                    data: [],
                    backgroundColor: 'rgba(33, 150, 243, 0.7)',
                    borderColor: 'rgba(33, 150, 243, 1)',
                    borderWidth: 1
                }, {
                    label: '线圈匝数与磁性强度关系',
                    data: [],
                    backgroundColor: 'rgba(76, 175, 80, 0.7)',
                    borderColor: 'rgba(76, 175, 80, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: '参数值'
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: '磁性强度 (%)'
                        },
                        min: 0,
                        max: 100
                    }
                }
            }
        });
    }

    updateChart() {
        const currentData = this.experimentData.map(exp => ({
            x: exp.current,
            y: exp.strength
        }));
        
        const coilData = this.experimentData.map(exp => ({
            x: exp.coilTurns,
            y: exp.strength
        }));
        
        this.chart.data.datasets[0].data = currentData;
        this.chart.data.datasets[1].data = coilData;
        this.chart.update();
    }

    saveData() {
        localStorage.setItem('electromagnetExperimentData', JSON.stringify(this.experimentData));
        this.showNotification('数据已保存！', 'success');
    }

    clearData() {
        this.experimentData = [];
        this.updateDataTable();
        this.updateChart();
        this.showNotification('数据已清空！', 'success');
    }

    compareData() {
        if (this.experimentData.length < 2) {
            this.showNotification('请至少记录两组数据进行对比！', 'error');
            return;
        }
        
        // 简单的对比分析
        const maxStrength = Math.max(...this.experimentData.map(exp => exp.strength));
        const maxExperiment = this.experimentData.find(exp => exp.strength === maxStrength);
        
        this.showNotification(`最强磁性: ${maxStrength}% (电流: ${maxExperiment.current.toFixed(1)}A, 匝数: ${maxExperiment.coilTurns}, 铁芯: ${maxExperiment.hasCore ? '有' : '无'})`, 'success');
    }

    checkTaskProgress() {
        if (this.currentStep === 1 && this.experimentData.length >= 3) {
            this.currentStep = 2;
            this.updateTaskStep();
            this.showNotification('现在进入步骤 2：固定电流，改变线圈匝数', 'success');
        } else if (this.currentStep === 2 && this.experimentData.length >= 6) {
            this.currentStep = 3;
            this.updateTaskStep();
            this.showNotification('现在进入步骤 3：总结规律', 'success');
        }
    }

    updateTaskStep() {
        document.querySelectorAll('.step').forEach(step => {
            step.classList.remove('active');
        });
        document.querySelector(`.step[data-step="${this.currentStep}"]`).classList.add('active');
    }

    showPrincipleModal() {
        document.getElementById('principle-modal').classList.add('show');
    }

    hidePrincipleModal() {
        document.getElementById('principle-modal').classList.remove('show');
    }

    showErrorModal(message) {
        document.getElementById('error-message').textContent = message;
        document.getElementById('error-modal').classList.add('show');
    }

    hideErrorModal() {
        document.getElementById('error-modal').classList.remove('show');
    }

    showNotification(message, type) {
        const notification = document.getElementById('notification');
        notification.textContent = message;
        notification.className = `notification show ${type}`;
        
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);
    }
}

// 初始化实验
const experiment = new ElectromagnetExperiment();

// 动画效果
function initAnimations() {
    // 电流与磁场动画
    const wire = document.querySelector('#current-field-animation .wire');
    const magneticField = document.querySelector('#current-field-animation .magnetic-field');
    
    if (wire && magneticField) {
        wire.style.width = '200px';
        wire.style.height = '10px';
        wire.style.backgroundColor = '#666';
        wire.style.position = 'relative';
        
        magneticField.style.position = 'absolute';
        magneticField.style.width = '20px';
        magneticField.style.height = '20px';
        magneticField.style.border = '2px solid #2196f3';
        magneticField.style.borderRadius = '50%';
        magneticField.style.animation = 'pulse 2s infinite';
    }
    
    // 磁化原理动画
    const particles = document.querySelector('#magnetization-animation .particles');
    if (particles) {
        particles.style.display = 'flex';
        particles.style.gap = '5px';
        
        for (let i = 0; i < 10; i++) {
            const particle = document.createElement('div');
            particle.style.width = '10px';
            particle.style.height = '10px';
            particle.style.backgroundColor = '#e74c3c';
            particle.style.borderRadius = '50%';
            particle.style.animation = `move ${2 + i * 0.5}s infinite`;
            particles.appendChild(particle);
        }
    }
}

// 添加动画样式
const style = document.createElement('style');
style.textContent = `
    @keyframes pulse {
        0% {
            transform: scale(1);
            opacity: 1;
        }
        100% {
            transform: scale(3);
            opacity: 0;
        }
    }
    
    @keyframes move {
        0% {
            transform: translateY(0);
        }
        50% {
            transform: translateY(-20px);
        }
        100% {
            transform: translateY(0);
        }
    }
    
    .nail {
        animation: nailAppear 0.5s ease forwards;
    }
    
    @keyframes nailAppear {
        0% {
            transform: translateY(20px);
            opacity: 0;
        }
        100% {
            transform: translateY(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);

// 初始化动画
window.addEventListener('load', initAnimations);