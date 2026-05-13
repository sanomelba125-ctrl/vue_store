<template>
  <div class="page-container">
    
    <el-tabs v-model="activeStatus" type="card" @tab-click="handleTabClick">
      <el-tab-pane label="全部订单" name="all"></el-tab-pane>
      
      <el-tab-pane label="待付款" name="0">
        <span slot="label"> 待付款</span>
      </el-tab-pane>
      
      <el-tab-pane label="待发货" name="1">
        <span slot="label"> 待发货</span>
      </el-tab-pane>
      
      <el-tab-pane label="售后/退款" name="-2">
        <span slot="label"> 售后处理</span>
      </el-tab-pane>
      <el-tab-pane label="已发货" name="2"></el-tab-pane>
      <el-tab-pane label="已完成" name="3"></el-tab-pane>
      <el-tab-pane label="已取消" name="-1"></el-tab-pane>
    </el-tabs>

<el-table :data="list" v-loading="loading" border style="width: 100%; margin-top: 15px;">
       <el-table-column prop="no" label="订单编号" width="180"></el-table-column>
       
       <el-table-column label="商品信息" min-width="250">
        <template slot-scope="scope">
           <div v-for="item in scope.row.items" :key="item.id" style="display: flex; margin-bottom: 5px; align-items: center;">
             <img :src="item.goodsPic" style="width: 40px; height: 40px; margin-right: 10px; object-fit: cover; border-radius: 4px;">
             <div>
               <div style="font-size: 13px;">{{ item.goodsName }}</div>
               <div style="color: #999; font-size: 12px;">x {{ item.number }}</div>
             </div>
           </div>
        </template>
      </el-table-column>

      <el-table-column prop="totalPrice" label="订单总价" width="100">
         <template slot-scope="scope">
           <span style="color: #f56c6c; font-weight: bold;">¥ {{ scope.row.totalPrice }}</span>
         </template>
      </el-table-column>

      <el-table-column label="收货人信息" width="220">
        <template slot-scope="scope">
          <div><i class="el-icon-user"></i> {{ scope.row.receiverName }}</div>
          <div><i class="el-icon-mobile"></i> {{ scope.row.receiverMobile }}</div>
          <div style="font-size: 12px; color: #666; margin-top: 5px;">{{ scope.row.receiverAddress }}</div>
        </template>
      </el-table-column>

      <el-table-column label="状态" width="100" align="center">
        <template slot-scope="scope">
           <el-tag :type="getStatusType(scope.row.status)" effect="dark">
             {{ getStatusText(scope.row.status) }}
           </el-tag>
        </template>
      </el-table-column>
      
      <el-table-column prop="createTime" label="下单时间" width="160"></el-table-column>

      <el-table-column label="操作" width="140" fixed="right" align="center">
        <template slot-scope="scope">
          <div class="action-box">
            
            <el-button 
              v-if="scope.row.status === 1" 
              type="primary" 
              size="mini" 
              class="action-btn"
              @click="handleDelivery(scope.row)">
              立即发货
            </el-button>

            <el-button 
              v-if="scope.row.status === -2" 
              type="warning" 
              size="mini" 
              class="action-btn"
              @click="openAuditDialog(scope.row)">
              审核退单
            </el-button>

            <el-button 
              v-if="scope.row.status >= 0 && scope.row.status < 3" 
              type="danger" 
              plain
              size="mini" 
              class="action-btn"
              @click="openForceRefundDialog(scope.row)">
              强制退单
            </el-button>

            <el-button
              v-if="scope.row.status === -1 || scope.row.status === 3 || scope.row.status <= -3"
              type="danger"
              size="mini"
              class="action-btn"
              @click="handleDelete(scope.row)">
              删除订单
            </el-button>

          </div>
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination-container">
      <el-pagination
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
        :current-page="pageParams.pageNum"
        :page-sizes="[10, 20, 30, 50]" 
        :page-size="pageParams.pageSize"
        layout="total, sizes, prev, pager, next, jumper"
        :total="total"
        background>
      </el-pagination>
    </div>

    <el-dialog title="退单审核" :visible.sync="auditVisible" width="400px">
        <el-form label-width="80px">
            <el-form-item label="退单理由">
              <div style="background: #f5f5f5; padding: 5px; border-radius: 4px;">
                {{ currentOrder.refund || '用户未填写' }}
              </div>
            </el-form-item>
            <el-form-item label="审核结果">
                <el-radio-group v-model="auditForm.pass">
                    <el-radio :label="true">通过 (同意退款)</el-radio>
                    <el-radio :label="false">驳回 (拒绝退款)</el-radio>
                </el-radio-group>
            </el-form-item>
            <el-form-item label="处理意见"><el-input type="textarea" v-model="auditForm.reason" placeholder="请输入驳回理由或备注"></el-input></el-form-item>
        </el-form>
        <div slot="footer">
            <el-button @click="auditVisible = false">取消</el-button>
            <el-button type="primary" @click="submitAudit">确定</el-button>
        </div>
    </el-dialog>

    <el-dialog title="强制退单" :visible.sync="forceVisible" width="400px">
        <el-alert title="注意：强制退单将直接结束订单并回退库存" type="warning" :closable="false" style="margin-bottom: 15px;"></el-alert>
        <el-form label-width="80px">
            <el-form-item label="退单原因"><el-input type="textarea" v-model="forceReason" placeholder="请输入强制退单的原因"></el-input></el-form-item>
        </el-form>
        <div slot="footer">
            <el-button @click="forceVisible = false">取消</el-button>
            <el-button type="danger" @click="submitForceRefund">确认退单</el-button>
        </div>
    </el-dialog>

  </div>
</template>

<script>
import { getShopOrderList, deliveryOrder, auditRefund, forceRefund, deleteShopOrder } from '@/api/modules/order'

export default {
  name: 'MyShopOrder',
  data() {
    return {
      activeStatus: 'all', // 当前选中的标签页
      list: [],
      total: 0,
      loading: false,
      pageParams: {
        pageNum: 1,
        pageSize: 10
      },
      // 审核相关
      auditVisible: false,
      currentOrder: {},
      auditForm: {
        pass: true,
        reason: ''
      },
      // 强退相关
      forceVisible: false,
      forceReason: ''
    }
  },
  mounted() {
    this.loadData()
  },
  methods: {
    loadData() {
      this.loading = true
      
      // 组装参数
      const params = {
        pageNum: this.pageParams.pageNum,
        pageSize: this.pageParams.pageSize
      }

      // 如果不是 'all'，则添加 status 参数
      if (this.activeStatus !== 'all') {
        params.status = parseInt(this.activeStatus)
      }

      getShopOrderList(params).then(res => {
        this.loading = false
        if (res.statusCode === '200') {
          this.list = res.data.records
          this.total = res.data.total
        }
      }).catch(() => { this.loading = false })
    },
    
    // 标签页点击事件
    handleTabClick() {
      this.pageParams.pageNum = 1 // 切换分类时重置到第一页
      this.loadData()
    },

    handleSizeChange(val) {
      this.pageParams.pageSize = val
      this.loadData()
    },
    handleCurrentChange(val) {
      this.pageParams.pageNum = val
      this.loadData()
    },
    
    // 发货
    handleDelivery(row) {
      this.$confirm('确认已打包好商品并进行发货?', '发货提示', { type: 'success' }).then(() => {
        deliveryOrder(row.id).then(res => {
          if (res.statusCode === '200') {
            this.$message.success('发货成功')
            this.loadData()
          }
        })
      }).catch(()=>{})
    },

    // 打开审核
    openAuditDialog(row) {
      this.currentOrder = row
      this.auditForm = { pass: true, reason: '' }
      this.auditVisible = true
    },
    // 提交审核
    submitAudit() {
      const params = {
        orderId: this.currentOrder.id,
        pass: this.auditForm.pass,
        reason: this.auditForm.reason
      }
      auditRefund(params).then(res => {
        if (res.statusCode === '200') {
          this.$message.success('审核完成')
          this.auditVisible = false
          this.loadData()
        } else {
          this.$message.error(res.message)
        }
      })
    },

    // 打开强退
    openForceRefundDialog(row) {
      this.currentOrder = row
      this.forceReason = ''
      this.forceVisible = true
    },
    
    // 提交强退
    submitForceRefund() {
      if (!this.forceReason) {
        this.$message.warning('请填写原因')
        return
      }
      forceRefund(this.currentOrder.id, this.forceReason).then(res => {
         if (res.statusCode === '200') {
          this.$message.success('强制退单成功')
          this.forceVisible = false
          this.loadData()
        } else {
          this.$message.error(res.message)
        }
      })
    },

    // vueX状态文字辅助
    getStatusText(status) {
       return this.$store.getters.getOrderStatusText(status)
    },
    // vueX状态颜色辅助
    getStatusType(status) {
       return this.$store.getters.getOrderStatusType(status)
    },

    // 删除订单
    handleDelete(row) {
      this.$confirm('删除后无法恢复，确定删除该订单吗？', '删除确认', {
        type: 'warning',
        confirmButtonText: '确定删除',
        confirmButtonClass: 'el-button--danger'
      }).then(() => {
        deleteShopOrder(row.id).then(res => {
          if (res.statusCode === '200') {
            this.$message.success('订单已删除')
            this.loadData()
          } else {
            this.$message.error(res.message)
          }
        })
      }).catch(() => {})
    }
  }
}
</script>

<style scoped>
.page-container { background: #fff; padding: 20px; border-radius: 4px; }
.pagination-container {
  margin-top: 30px;
  padding-bottom: 20px;
  text-align: center;
}
/* 给标签页加一点样式优化 */
.el-tabs__item i {
  margin-right: 5px;
}
/* 新增操作按钮的样式 */
.action-box {
  display: flex;
  flex-direction: column;
  align-items: center; /* 居中对齐 */
}

/* 统一按钮样式模仿 UserOrder.vue */
.action-btn {
  margin-left: 0 !important; /* 清除 element-ui 默认的左边距 */
  margin-bottom: 5px;        /* 垂直间距 */
  width: 90px;               /* 固定宽度，让按钮上下整齐 */
}
.action-btn:last-child {
  margin-bottom: 0;
}
</style>